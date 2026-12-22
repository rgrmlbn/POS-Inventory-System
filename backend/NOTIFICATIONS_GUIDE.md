# Notifications: how they work

This guide follows a notification from a stock change to the notification bell.

```text
Stock drops below the reorder level
  -> backend saves a notification for each inventory reader
  -> backend publishes an event
  -> WebSocket sends a message to connected recipients
  -> frontend refreshes the notification list and unread count through the API
```

The database keeps the notification. The WebSocket tells an open browser that it should refresh.

## 1. Stock change triggers a notification

When a sale decreases stock, `SaleServiceImpl` calls `InventoryService.decreaseStock`. Updating an inventory quantity also checks for a reorder-level crossing.

`InventoryServiceImpl` only creates an alert when stock moves from at or above the reorder level to below it:

```java
if (previousQuantity >= reorderLevel && updatedQuantity < reorderLevel) {
    notificationService.sendToUsersWithPermission(
            "INVENTORY_READ",
            "LOW_STOCK",
            "Low stock alert",
            message
    );
}
```

This avoids sending another alert for every later change while stock is already below the level.

## 2. Backend saves one notification per recipient

`NotificationServiceImpl` finds users with the requested permission and saves a separate notification for each user:

```java
List<UserEntity> users = userRepository.findAllByPermissionName(permissionName);

for (UserEntity user : users) {
    saveNotification(user, type, title, message);
}
```

`saveNotification` writes the notification to the database, then publishes an in-process Spring event:

```java
NotificationEntity savedNotification = notificationRepository.save(notification);

applicationEventPublisher.publishEvent(NotificationCreatedEvent.builder()
        .recipientUserId(user.getId())
        .notification(notificationMapper.toResponse(savedNotification))
        .build()
);
```

The `.build()` creates the event object. `NotificationCreatedEvent` carries the recipient's user ID and the saved notification response. It is a message inside the backend; it is not the WebSocket message itself.

The notification record contains the recipient, type, title, message, and read time. A `null` read time means it is unread. `NotificationMapper` converts the entity into `NotificationResponse` for API and WebSocket use.

## 3. WebSocket addresses are set up in one place

`NotificationWebSocketConfig` defines the address parts:

```java
public static final String BROKER_PREFIX = "/queue";
public static final String APPLICATION_PREFIX = "/app";
public static final String USER_PREFIX = "/user";
public static final String NOTIFICATION_QUEUE = BROKER_PREFIX + "/notifications";
public static final String USER_NOTIFICATIONS_DESTINATION = USER_PREFIX + NOTIFICATION_QUEUE;
```

That makes the full browser subscription address:

```text
/user/queue/notifications
```

The config also sets up the connection and broker:

```java
registry.addEndpoint("/ws")
        .setAllowedOrigins(allowedOrigins.toArray(new String[0]));

registry.enableSimpleBroker(BROKER_PREFIX);
registry.setApplicationDestinationPrefixes(APPLICATION_PREFIX);
registry.setUserDestinationPrefix(USER_PREFIX);
```

- `/ws` is where the browser opens the WebSocket connection.
- `/queue` is the prefix handled by Spring's built-in message broker.
- `/user` tells Spring to route a message to a particular connected user.
- `/app` is reserved for browser-to-backend messages. This notification feature does not use it, and the interceptor blocks browser `SEND` commands.

The Java backend uses `NOTIFICATION_QUEUE` when sending and `USER_NOTIFICATIONS_DESTINATION` when checking subscriptions. The frontend has its own named constant with the same full value because Java and TypeScript cannot directly share a constant.

## 4. Frontend connects and subscribes

`NotificationBell` starts `useNotificationLiveUpdates`, which calls `NotificationService.subscribeToLiveUpdates`.

The frontend gets the access token, connects to `/ws`, and subscribes to the full user destination:

```typescript
const accessToken = AuthService.getAccessToken();
if (!accessToken) {
  return () => {};
}

const NOTIFICATIONS_DESTINATION = "/user/queue/notifications";
const brokerProtocol =
  window.location.protocol === "https:" ? "wss:" : "ws:";

const client = new Client({
  brokerURL: `${brokerProtocol}//${window.location.host}/ws`,
  connectHeaders: {
    Authorization: `Bearer ${accessToken}`,
  },
  reconnectDelay: 5000,
  onConnect: () => {
    client.subscribe(NOTIFICATIONS_DESTINATION, onNotificationUpdate);
  },
});

client.activate();
return () => {
  void client.deactivate();
};
```

The connection uses `ws://` on an HTTP page and `wss://` on an HTTPS page. It retries after a connection problem and closes when the component unmounts.

`useNotificationLiveUpdates` provides the callback that runs when a message arrives:

```typescript
NotificationService.subscribeToLiveUpdates(() => {
  void queryClient.invalidateQueries({
    queryKey: ["notifications"],
  });
}, setConnectionError);
```

## 5. Backend checks the WebSocket user

`NotificationChannelInterceptor` checks incoming WebSocket commands. When the browser connects, it reads the bearer token, checks that it is valid and not blacklisted, then loads the user.

The interceptor sets the WebSocket user's name to their ID as text:

```java
return new UsernamePasswordAuthenticationToken(
        userId.toString(),
        token,
        principal.getAuthorities()
);
```

Later, it only allows that user to subscribe to `USER_NOTIFICATIONS_DESTINATION`. This is why the frontend subscription and backend destination must match.

## 6. Spring sends the event after the save succeeds

`NotificationWebSocketPublisher` listens for `NotificationCreatedEvent`:

```java
@TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
public void publishNotification(NotificationCreatedEvent event) {
    messagingTemplate.convertAndSendToUser(
            event.recipientUserId().toString(),
            NotificationWebSocketConfig.NOTIFICATION_QUEUE,
            event.notification()
    );
}
```

Spring calls this method automatically when the event is published, after the database transaction commits. `convertAndSendToUser` takes two routing pieces:

1. `recipientUserId` chooses which user's connection receives the message.
2. `NOTIFICATION_QUEUE` chooses the notification queue for that user.

The publisher passes `/queue/notifications`, without `/user`, because `convertAndSendToUser` handles the user-specific prefix. The browser listens at the full address `/user/queue/notifications`.

## 7. Frontend refreshes its data

When the WebSocket message arrives, `useNotificationLiveUpdates` invalidates the notification queries:

```typescript
void queryClient.invalidateQueries({
  queryKey: ["notifications"],
});
```

That tells React Query to refresh the active notification queries. `NotificationService` makes these API requests:

```text
GET /api/v1/notifications
GET /api/v1/notifications/unread-count
```

`NotificationController` calls `NotificationServiceImpl`. The service uses the signed-in user's ID to load their notifications and unread count. The bell then displays the refreshed list and badge.

The WebSocket callback uses the incoming message as a signal to refresh; it does not display the message body directly. If the browser is disconnected, the live message may be missed, but the database record remains available through the REST API.

## 8. Marking notifications as read

The bell uses these authenticated API requests:

| Request | Result |
| --- | --- |
| `PATCH /api/v1/notifications/{id}/read` | Marks one notification as read for the signed-in user. |
| `PATCH /api/v1/notifications/read-all` | Marks all of that user's unread notifications as read. |

After a successful request, the frontend invalidates the notification queries so the list and unread count refresh.

## Main files

- `src/main/java/com/spring/backend/module/product/inventory/service/impl/InventoryServiceImpl.java` — detects the low-stock crossing.
- `src/main/java/com/spring/backend/module/notification/service/impl/NotificationServiceImpl.java` — saves notifications and publishes events.
- `src/main/java/com/spring/backend/module/notification/config/NotificationWebSocketConfig.java` — defines the WebSocket endpoint and destination prefixes.
- `src/main/java/com/spring/backend/module/notification/config/NotificationChannelInterceptor.java` — authenticates connections and restricts subscriptions.
- `src/main/java/com/spring/backend/module/notification/service/impl/NotificationWebSocketPublisher.java` — sends events to connected users.
- `frontend/src/notification/services/NotificationService.ts` — REST calls and WebSocket subscription.
- `frontend/src/notification/hooks/useNotificationLiveUpdates.ts` — refreshes notification queries when a live message arrives.
- `frontend/src/notification/components/NotificationBell.tsx` — displays the list, unread badge, and read actions.
