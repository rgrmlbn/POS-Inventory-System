package com.spring.backend.module.notification.service.impl;

import com.spring.backend.module.notification.dto.response.NotificationResponse;
import com.spring.backend.module.notification.event.NotificationCreatedEvent;
import org.junit.jupiter.api.Test;
import org.springframework.messaging.simp.SimpMessagingTemplate;

import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;

class NotificationWebSocketPublisherTest {

    @Test
    void sendsNotificationToTheRecipientQueue() {
        SimpMessagingTemplate messagingTemplate = mock(SimpMessagingTemplate.class);
        NotificationWebSocketPublisher publisher = new NotificationWebSocketPublisher(
                messagingTemplate
        );
        NotificationResponse notification = NotificationResponse.builder()
                .id(7L)
                .title("Low stock alert")
                .build();

        publisher.publishNotification(new NotificationCreatedEvent(
                "manager@example.com",
                notification
        ));

        verify(messagingTemplate).convertAndSendToUser(
                "manager@example.com",
                "/queue/notifications",
                notification
        );
    }
}
