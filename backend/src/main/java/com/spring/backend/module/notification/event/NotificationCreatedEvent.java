package com.spring.backend.module.notification.event;

import com.spring.backend.module.notification.dto.response.NotificationResponse;
import lombok.Builder;

@Builder
public record NotificationCreatedEvent(
        Long recipientUserId,
        NotificationResponse notification
) {
}
