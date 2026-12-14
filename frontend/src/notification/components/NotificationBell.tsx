import { useEffect, useRef, useState } from "react";
import { FiBell } from "react-icons/fi";
import { useMarkAllNotificationsAsReadMutation } from "../hooks/patch/useMarkAllNotificationsAsReadMutation";
import { useMarkNotificationAsReadMutation } from "../hooks/patch/useMarkNotificationAsReadMutation";
import { useNotificationsPageQuery } from "../hooks/get/useNotificationsPageQuery";
import { useUnreadNotificationCountQuery } from "../hooks/get/useUnreadNotificationCountQuery";
import { useNotificationWebSocket } from "../hooks/useNotificationWebSocket";

export function NotificationBell() {
  const [open, setOpen] = useState(false);
  const notificationRef = useRef<HTMLDivElement>(null);
  const { connected } = useNotificationWebSocket();
  const {
    notifications,
    loading,
    error,
    refetch,
  } = useNotificationsPageQuery(0, 10);
  const {
    unreadCount,
    error: unreadCountError,
  } = useUnreadNotificationCountQuery();
  const {
    markNotificationAsRead,
    marking,
    error: markError,
  } = useMarkNotificationAsReadMutation();
  const {
    markAllNotificationsAsRead,
    markingAll,
    error: markAllError,
  } = useMarkAllNotificationsAsReadMutation();

  useEffect(() => {
    if (!open) {
      return;
    }

    function closeOnOutsideClick(event: MouseEvent) {
      if (
        notificationRef.current &&
        !notificationRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    }

    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
      }
    }

    document.addEventListener("mousedown", closeOnOutsideClick);
    document.addEventListener("keydown", closeOnEscape);

    return () => {
      document.removeEventListener("mousedown", closeOnOutsideClick);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [open]);

  const unreadLabel = unreadCount > 99 ? "99+" : unreadCount.toString();

  return (
    <div className="relative" ref={notificationRef}>
      <button
        aria-controls="notification-list"
        aria-expanded={open}
        aria-label={
          unreadCount > 0
            ? `Notifications, ${unreadCount} unread`
            : "Notifications"
        }
        className="relative inline-flex min-h-11 min-w-11 cursor-pointer items-center justify-center rounded-full border border-border bg-surface p-0 text-muted transition duration-150 ease-in-out hover:bg-page hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
        onClick={() => setOpen((previousOpen) => !previousOpen)}
        type="button"
      >
        <FiBell aria-hidden="true" className="h-5 w-5 shrink-0" />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 inline-flex min-h-5 min-w-5 items-center justify-center rounded-full bg-danger px-1 text-[10px] leading-none font-bold text-white">
            {unreadLabel}
          </span>
        )}
      </button>

      {open && (
        <section
          aria-label="Notifications"
          className="fixed top-[4.5rem] left-1/2 z-50 max-h-[calc(100dvh_-_6rem)] w-[calc(100vw_-_1.5rem)] max-w-md -translate-x-1/2 overflow-hidden rounded-xl border border-border bg-surface shadow-xl lg:absolute lg:top-12 lg:right-0 lg:left-auto lg:w-[min(22rem,calc(100vw_-_3rem))] lg:translate-x-0"
          id="notification-list"
        >
          <header className="flex items-start justify-between gap-3 border-b border-border px-3 py-3 sm:items-center sm:px-4">
            <div className="min-w-0 flex-1">
              <h2 className="text-sm font-semibold text-foreground sm:text-base">
                Notifications
              </h2>
              <p className="mt-0.5 flex items-center gap-1.5 text-[11px] text-muted sm:text-xs">
                <span
                  aria-hidden="true"
                  className={`h-1.5 w-1.5 rounded-full ${
                    connected ? "bg-tone-green" : "bg-tone-amber"
                  }`}
                />
                {connected ? "Live updates on" : "Connecting to live updates"}
              </p>
            </div>
            <button
              className="inline-flex min-h-10 shrink-0 cursor-pointer items-center justify-center whitespace-nowrap rounded-lg text-xs font-medium text-brand hover:text-brand-hover disabled:cursor-not-allowed disabled:opacity-50 sm:min-h-0"
              disabled={unreadCount === 0 || markingAll}
              onClick={() => markAllNotificationsAsRead()}
              type="button"
            >
              {markingAll ? "Marking..." : "Mark all read"}
            </button>
          </header>

          {unreadCountError && (
            <p className="border-b border-border px-3 py-2 text-[11px] text-danger sm:px-4 sm:text-xs" role="alert">
              Could not load the unread count.
            </p>
          )}

          {markError && (
            <p className="border-b border-border px-3 py-2 text-[11px] text-danger sm:px-4 sm:text-xs" role="alert">
              Could not mark this notification as read. Try again.
            </p>
          )}

          {markAllError && (
            <p className="border-b border-border px-3 py-2 text-[11px] text-danger sm:px-4 sm:text-xs" role="alert">
              Could not mark all notifications as read. Try again.
            </p>
          )}

          <div className="max-h-[min(24rem,calc(100dvh_-_11rem))] overflow-y-auto overscroll-contain lg:max-h-96">
            {loading ? (
              <div className="px-3 sm:px-4">
                <span className="sr-only" role="status">
                  Loading notifications...
                </span>
                <ul aria-hidden="true" className="divide-y divide-border">
                  {Array.from({ length: 3 }, (_, index) => (
                    <li
                      className="flex h-32 shrink-0 items-start gap-2 overflow-hidden py-3 sm:gap-3"
                      key={index}
                    >
                      <div className="min-w-0 flex-1 space-y-2 pt-1">
                        <div className="h-4 w-2/3 rounded bg-border motion-safe:animate-pulse" />
                        <div className="h-3 w-full rounded bg-border motion-safe:animate-pulse" />
                        <div className="h-3 w-4/5 rounded bg-border motion-safe:animate-pulse" />
                        <div className="h-3 w-1/3 rounded bg-border motion-safe:animate-pulse" />
                      </div>
                      <div className="h-11 w-11 shrink-0 rounded-md bg-border motion-safe:animate-pulse" />
                    </li>
                  ))}
                </ul>
              </div>
            ) : error ? (
              <div className="px-3 py-8 text-center sm:px-4">
                <p className="text-xs text-danger sm:text-sm" role="alert">
                  Could not load notifications.
                </p>
                <button
                  className="mt-2 min-h-10 cursor-pointer text-xs font-medium text-brand hover:text-brand-hover sm:text-sm"
                  onClick={() => void refetch()}
                  type="button"
                >
                  Try again
                </button>
              </div>
            ) : notifications.length === 0 ? (
              <p className="px-3 py-8 text-center text-xs text-muted sm:px-4 sm:text-sm">
                You&apos;re all caught up.
              </p>
            ) : (
              <ul className="divide-y divide-border">
                {notifications.map((notification) => (
                  <li
                    className={`flex h-32 shrink-0 items-start gap-2 overflow-hidden px-3 py-3 sm:gap-3 sm:px-4 ${
                      notification.readAt ? "" : "bg-brand-soft/50"
                    }`}
                    key={notification.id}
                  >
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-foreground sm:text-base">
                        {notification.title}
                      </p>
                      <p className="mt-1 line-clamp-2 break-words text-xs leading-5 text-muted sm:text-sm">
                        {notification.message}
                      </p>
                      <p className="mt-1.5 text-[11px] text-muted sm:text-xs">
                        {new Date(notification.createdAt).toLocaleString()}
                      </p>
                    </div>
                    {!notification.readAt && (
                      <button
                        aria-label={`Mark ${notification.title} as read`}
                        className="inline-flex min-h-11 min-w-11 shrink-0 cursor-pointer items-center justify-center rounded-md text-muted transition hover:bg-page hover:text-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand disabled:cursor-not-allowed disabled:opacity-50"
                        disabled={marking}
                        onClick={() => markNotificationAsRead(notification.id)}
                        title="Mark as read"
                        type="button"
                      >
                        <span
                          aria-hidden="true"
                          className="h-2.5 w-2.5 rounded-full bg-brand"
                        />
                      </button>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
      )}
    </div>
  );
}
