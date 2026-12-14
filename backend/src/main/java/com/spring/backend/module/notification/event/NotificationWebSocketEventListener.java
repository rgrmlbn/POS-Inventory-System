package com.spring.backend.module.notification.event;

import lombok.RequiredArgsConstructor;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Component;
import org.springframework.transaction.event.TransactionPhase;
import org.springframework.transaction.event.TransactionalEventListener;

/** Sends persisted notifications only after the transaction that created them commits. */
@Component
@RequiredArgsConstructor
public class NotificationWebSocketEventListener {

    private static final String NOTIFICATION_DESTINATION = "/queue/notifications";

    private final SimpMessagingTemplate messagingTemplate;

    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
    public void sendNotification(NotificationCreatedEvent event) {
        messagingTemplate.convertAndSendToUser(
                String.valueOf(event.userId()),
                NOTIFICATION_DESTINATION,
                event.notification()
        );
    }
}
