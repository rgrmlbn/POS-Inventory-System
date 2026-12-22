package com.spring.backend.module.notification.event;

import com.spring.backend.module.notification.dto.response.NotificationResponse;

public record NotificationCreatedEvent(
        String recipientUsername,
        NotificationResponse notification
) {
}
