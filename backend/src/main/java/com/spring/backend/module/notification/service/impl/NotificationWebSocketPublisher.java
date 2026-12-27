package com.spring.backend.module.notification.service.impl;

import com.spring.backend.module.notification.config.NotificationWebSocketDestinations;
import com.spring.backend.module.notification.event.NotificationCreatedEvent;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.messaging.MessagingException;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Component;
import org.springframework.transaction.event.TransactionPhase;
import org.springframework.transaction.event.TransactionalEventListener;

@Component
@RequiredArgsConstructor
@Slf4j
public class NotificationWebSocketPublisher {

    private final SimpMessagingTemplate messagingTemplate;

    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
    public void publishNotification(NotificationCreatedEvent event) {
        try {
            messagingTemplate.convertAndSendToUser(
                    event.recipientUserId().toString(),
                    NotificationWebSocketDestinations.NOTIFICATION_QUEUE,
                    event.notification()
            );
        } catch (MessagingException exception) {
            log.error(
                    "Could not publish live notification {}.",
                    event.notification().getId(),
                    exception
            );
        }
    }
}
