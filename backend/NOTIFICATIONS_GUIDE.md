# Notifications guide

Notifications are stored in the database and loaded through authenticated REST requests. The application does not send notification updates to an open browser automatically. Opening the notification bell refetches the list and unread count.

```mermaid
sequenceDiagram
    participant Action as Inventory or sale action
    participant Inventory as InventoryService
    participant Notify as NotificationService
    participant DB as Database
    participant UI as Browser notification bell

    Action->>Inventory: Change stock quantity
    Inventory->>Inventory: Check reorder-level crossing
    Inventory->>Notify: Create low-stock alert
    Notify->>DB: Save one notification per recipient
    UI->>DB: Fetch notification list and unread count when opened
```

## What creates a notification?

The current notification type is a low-stock alert. It is created when stock moves from at or above a product's reorder level to below it. The check is in `InventoryServiceImpl`.

The notification service finds users with the `INVENTORY_READ` permission and stores an individual notification for each user. Each copy has its own read status.

## Storage and API

The `notifications` table stores the recipient, type, title, message, creation time, and read time. The notification service maps database entities into `NotificationResponse` values for API responses.

The authenticated API is rooted at `/api/v1/notifications`:

| Request | What it does | Successful response |
|---|---|---|
| `GET /api/v1/notifications` | Gets the current user's notifications, newest first. | `200 OK` and a JSON array. |
| `GET /api/v1/notifications/unread-count` | Counts unread notifications for the current user. | `200 OK` and a number. |
| `PATCH /api/v1/notifications/{id}/read` | Marks one of the current user's notifications as read. | `204 No Content`. |
| `PATCH /api/v1/notifications/read-all` | Marks all of the current user's unread notifications as read. | `204 No Content`. |

The service scopes reads and updates to the authenticated user's ID. Marking a notification read more than once is harmless.

## Frontend behavior

The navbar contains the notification bell. Its TanStack Query hooks load the list and unread count through `NotificationService`. Opening the bell refetches both values. Marking one or all notifications as read invalidates those queries so the displayed list and badge refresh.

If a notification is created while the bell is closed, its badge will update the next time the bell is opened. There is no automatic background notification delivery.

## Related lifecycle behavior and limitations

When an administrator deletes a user, that user's notifications are deleted first. The notification list is not paginated and has no retention cleanup endpoint. The current UI displays the title and message without special styling based on the notification type.
