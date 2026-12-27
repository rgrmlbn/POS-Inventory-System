package com.spring.backend.module.notification.config;

import com.spring.backend.module.config.WebSocketConfig;

public final class NotificationWebSocketDestinations {

    public static final String NOTIFICATION_QUEUE =
            WebSocketConfig.BROKER_PREFIX + "/notifications";
    public static final String USER_NOTIFICATIONS_DESTINATION =
            WebSocketConfig.USER_PREFIX + NOTIFICATION_QUEUE;

    private NotificationWebSocketDestinations() {
    }
}
