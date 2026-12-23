# Notifications: Beginner-Friendly Complete Guide

This guide follows notifications from the action that creates them, through database storage and WebSocket delivery, to the notification bell in the React frontend.

## 1. The simple mental model

The system uses two paths:

1. **Database storage** keeps a notification in the user's inbox so it can be read later.
2. **WebSocket delivery** tells a connected browser that it should refresh its inbox now.

Think of the database as the inbox and WebSocket as the doorbell. The doorbell is only a signal; the inbox is the durable record.

```mermaid
sequenceDiagram
    participant Action as Sale or inventory edit
    participant Inventory as InventoryService
    participant Notify as NotificationService
    participant DB as Database
    participant WS as WebSocket
    participant UI as Browser notification bell

    Action->>Inventory: Change stock quantity
    Inventory->>Inventory: Check whether stock crossed below reorder level
    Inventory->>Notify: Send alert to INVENTORY_READ users
    Notify->>DB: Save one notification per recipient
    Notify->>WS: Publish an application event
    WS->>UI: Send after the transaction commits
    UI->>UI: Invalidate cached notification data
    UI->>DB: Refetch list and unread count through REST API
```

## 2. What creates a notification?

The current notification type is a low-stock alert. It is created when stock moves from **at or above** the product's reorder level to **below** that level.

The rule is in [`InventoryServiceImpl.java`](../../backend/src/main/java/com/spring/backend/module/product/inventory/service/impl/InventoryServiceImpl.java#L214):

```java
int reorderLevel = inventory.getProduct().getReorderLevel();

if (previousQuantity >= reorderLevel && updatedQuantity < reorderLevel) {
    String productName = inventory.getProduct().getProductName();
    String message = productName + " is below its reorder level. Current stock: "
            + updatedQuantity + ", reorder level: " + reorderLevel + ".";

    notificationService.sendToUsersWithPermission(
            "INVENTORY_READ",
            "LOW_STOCK",
            "Low stock alert",
            message
    );
}
```

For a reorder level of `5`:

| Stock change | Alert? | Explanation |
|---|---:|---|
| `6 → 4` | Yes | Stock moved from at least 5 to below 5. |
| `5 → 4` | Yes | Stock started at the reorder level and then went below it. |
| `4 → 3` | No | Stock was already below the level. |
| `4 → 8` | No | Stock increased. |
| `8 → 4` | Yes | Stock crossed below the level again. |

This is a **crossing alert**, not a repeated reminder for every change while stock remains low. If stock goes back to the reorder level and later drops below it again, another alert is created.

### Paths that check the rule

- **Manual inventory edit:** `updateInventoryById` saves the edited quantity and then checks whether it crossed the reorder level.
- **Sale:** `SaleServiceImpl.createSale` calls `inventoryService.decreaseStock(...)` for each sale item. That method reduces stock and checks the rule.

### Paths that currently do not check the rule

- Creating inventory initializes its quantity to zero but does not check for an alert.
- Receiving stock through a purchase increases stock but does not check for an alert.

The relevant inventory methods are in [`InventoryServiceImpl.java`](../../backend/src/main/java/com/spring/backend/module/product/inventory/service/impl/InventoryServiceImpl.java#L119), and the sale and purchase call sites are in [`SaleServiceImpl.java`](../../backend/src/main/java/com/spring/backend/module/product/sale/service/impl/SaleServiceImpl.java#L108) and [`PurchaseServiceImpl.java`](../../backend/src/main/java/com/spring/backend/module/product/purchase/service/impl/PurchaseServiceImpl.java#L88).

## 3. Who receives the alert?

The low-stock trigger asks for users with the `INVENTORY_READ` permission. The notification service finds those users and creates a separate notification for each one:

```java
userRepository.findAllByPermissionName(permissionName)
        .forEach(user -> saveAndPublish(user, type, title, message));
```

The user query follows users' roles and each role's permissions. Each recipient has a separate notification row, so one user's read status does not affect another user's copy.

There is also a `sendToUser(...)` service method for sending to one user, but no current caller was found. The active trigger found in this codebase sends `LOW_STOCK` alerts to `INVENTORY_READ` users.

## 4. How a notification is saved

### Notification entity

The JPA entity is a Java object mapped to a database row. [`NotificationEntity.java`](../../backend/src/main/java/com/spring/backend/module/notification/entity/NotificationEntity.java#L16) stores:

- `user`: the recipient.
- `type`: for example, `LOW_STOCK`.
- `title`: for example, `Low stock alert`.
- `message`: the product and quantity details.
- `readAt`: when the user marked it as read; `null` means unread.

It extends `BaseEntity`, which provides an ID, `createdAt`, and `updatedAt`. The database table is `notifications`. It has a foreign key to the user and an index on user and creation time to help load that user's newest notifications. The SQL definition is in [`schema.sql`](../../backend/schema.sql#L7).

### Save, map, and publish

The service creates and saves the entity, maps it to a response DTO, then publishes an application event:

```java
private void saveAndPublish(UserEntity user, String type, String title, String message) {
    NotificationEntity notification = new NotificationEntity();
    notification.setUser(user);
    notification.setType(type);
    notification.setTitle(title);
    notification.setMessage(message);

    NotificationEntity savedNotification = notificationRepository.save(notification);
    NotificationResponse response = notificationMapper.toResponse(savedNotification);

    eventPublisher.publishEvent(new NotificationCreatedEvent(user.getId(), response));
}
```

The response type is [`NotificationResponse.java`](../../backend/src/main/java/com/spring/backend/module/notification/dto/response/NotificationResponse.java#L12). The mapper copies the ID, type, title, message, creation time, and read time into that response. The API returns this DTO instead of exposing the JPA entity.

Example response:

```json
{
  "id": 123,
  "type": "LOW_STOCK",
  "title": "Low stock alert",
  "message": "Rice is below its reorder level. Current stock: 4, reorder level: 5.",
  "createdAt": "2026-12-21T09:30:00Z",
  "readAt": null
}
```

Here, `readAt: null` means unread.

The service implementation is [`NotificationServiceImpl.java`](../../backend/src/main/java/com/spring/backend/module/notification/service/impl/NotificationServiceImpl.java#L80), and the mapping is in [`NotificationMapper.java`](../../backend/src/main/java/com/spring/backend/module/notification/mapper/NotificationMapper.java#L8).

## 5. Real-time WebSocket delivery

Saving the notification and sending its live message are separate steps. The service publishes a `NotificationCreatedEvent`. A listener waits for that event and then sends it to the recipient's user destination:

```java
@TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
public void sendNotification(NotificationCreatedEvent event) {
    messagingTemplate.convertAndSendToUser(
            String.valueOf(event.userId()),
            "/queue/notifications",
            event.notification()
    );
}
```

`AFTER_COMMIT` means the live message is sent only after the database transaction succeeds. If the transaction rolls back, the listener does not send the notification.

For example, a sale may reduce stock and reach the alert condition, then fail a later validation. Sale creation is transactional, so the stock change and notification are rolled back together; the browser does not receive an alert for a sale that failed.

The WebSocket is a live delivery path, not durable storage. If the browser is disconnected, it can miss that individual live message. The saved notification remains in the database and is returned the next time the browser requests the notification list.

The application uses Spring's simple in-memory message broker. It serves destinations such as `/queue`, and the notification path is `/user/queue/notifications`. Configuration is in [`StompWebSocketConfig.java`](../../backend/src/main/java/com/spring/backend/module/config/StompWebSocketConfig.java#L16).

## 6. Authentication and recipient isolation

Notification REST endpoints require an authenticated request. The service gets the current user's ID from Spring Security and uses that ID for reads and updates.

For WebSocket connections:

1. The frontend includes its bearer access token when it connects.
2. The backend validates the token and loads the user.
3. The authenticated WebSocket principal uses the user's ID as its name.
4. The notification is sent to that ID's user destination.

The token handling is in [`StompAuthenticationInterceptor.java`](../../backend/src/main/java/com/spring/backend/module/security/interceptor/StompAuthenticationInterceptor.java#L25). [`WebSocketPrincipal.java`](../../backend/src/main/java/com/spring/backend/module/security/principal/WebSocketPrincipal.java#L9) returns the user ID as its principal name. [`NotificationStompAuthorizationHandler.java`](../../backend/src/main/java/com/spring/backend/module/notification/interceptor/NotificationStompAuthorizationHandler.java#L10) permits an authenticated user to subscribe to `/user/queue/notifications`.

For REST reads, the service filters by the logged-in user's ID. To mark a single notification as read, it looks up the row by both notification ID and current user ID. This prevents a user from changing another user's notification.

## 7. REST API: read and update notifications

The base path is `/api/v1/notifications`, defined by [`NotificationController.java`](../../backend/src/main/java/com/spring/backend/module/notification/controller/NotificationController.java#L21).

| Request | What it does | Successful response |
|---|---|---|
| `GET /api/v1/notifications` | Gets the current user's notifications, newest first. | `200 OK` and a JSON array. |
| `GET /api/v1/notifications/unread-count` | Counts rows for that user where `readAt` is `null`. | `200 OK` and a number. |
| `PATCH /api/v1/notifications/{id}/read` | Marks that user's notification as read. | `204 No Content`. |
| `PATCH /api/v1/notifications/read-all` | Marks that user's unread notifications as read. | `204 No Content`. |

For a single notification, the service sets `readAt` only when it is currently `null`, so repeating the request is harmless. “Mark all read” updates only unread rows belonging to the current user.

The service and database queries are in [`NotificationServiceImpl.java`](../../backend/src/main/java/com/spring/backend/module/notification/service/impl/NotificationServiceImpl.java#L43) and [`NotificationRepository.java`](../../backend/src/main/java/com/spring/backend/module/notification/repository/NotificationRepository.java#L15).

## 8. How the frontend displays and refreshes notifications

The shared navbar includes the notification bell in [`Navbar.tsx`](../../frontend/src/shared/components/Navbar.tsx#L78). The UI component is [`NotificationBell.tsx`](../../frontend/src/notification/components/NotificationBell.tsx#L9).

When the bell component is mounted, its hooks request both the notification list and unread count through TanStack Query. The HTTP calls are in [`NotificationService.ts`](../../frontend/src/notification/services/NotificationService.ts#L4).

The WebSocket hook subscribes to the user's queue. When a message arrives, it invalidates the cached notification queries:

```ts
client.subscribe("/user/queue/notifications", () => {
  queryClient.invalidateQueries({ queryKey: ["notifications"] });
});
```

Invalidating means “this cached data may now be old; fetch it again.” The frontend then requests the notification list and unread count from the REST API. It does not directly add the WebSocket payload to its list; the database-backed REST response remains the source of truth.

The connection logic is in [`useNotificationWebSocket.ts`](../../frontend/src/notification/hooks/useNotificationWebSocket.ts#L6). When a user marks one notification or all notifications as read, the frontend sends a `PATCH` request. On success, it invalidates the notification queries so the list and badge refresh.

The bell displays loading and error messages. Unread notifications get a highlighted background, and counts above 99 display as `99+`.

Axios authentication is installed at app startup in [`main.tsx`](../../frontend/src/main.tsx). Its request interceptor adds the bearer token and has a refresh-token path for `401` responses. The WebSocket client also sends the bearer token in its STOMP connection headers, as shown in [`WebSocketService.ts`](../../frontend/src/shared/services/WebSocketService.ts#L15).

## 9. Related lifecycle behavior

When an administrator deletes a user, the application deletes that user's notifications before deleting the user. This avoids leaving notification rows linked to a removed user. See [`UserAdminServiceImpl.java`](../../backend/src/main/java/com/spring/backend/module/user/user/admin/service/impl/UserAdminServiceImpl.java#L182).

I found no notification email, SMS, or operating-system push delivery in this feature. Email-related configuration exists in application properties, but I found no notification code using it. The notification process described here is in-app database storage plus WebSocket updates.

## 10. Current limitations and code notes

- The notification list is **not paginated**. Pagination code remains commented out, so the API returns the user's entire list. That can become expensive as notifications accumulate.
- There is no notification deletion or retention cleanup endpoint. Notifications are removed when their user is deleted.
- `type` is a string, and the current UI displays the title and message without using the type to choose a special visual style.
- `schema.sql` repeats the notification table creation along with a repeated copy of the broader schema. I found no `spring.sql.init` setting that runs this file automatically; the application profiles use Hibernate schema management. Running the whole SQL file manually may fail when it reaches the repeated `CREATE TABLE notifications`.
- The inventory tests mock `NotificationService`, but the tests inspected do not directly assert the low-stock crossing behavior or notification delivery.
