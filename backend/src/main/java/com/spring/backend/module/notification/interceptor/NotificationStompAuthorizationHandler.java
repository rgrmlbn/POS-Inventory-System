package com.spring.backend.module.notification.interceptor;

import com.spring.backend.module.security.interceptor.StompDestinationAuthorizationHandler;
import org.springframework.messaging.simp.stomp.StompCommand;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Component;

/** Allows authenticated users to subscribe to their own notification queue. */
@Component
public class NotificationStompAuthorizationHandler implements StompDestinationAuthorizationHandler {

    private static final String NOTIFICATION_DESTINATION = "/user/queue/notifications";

    @Override
    public boolean supports(StompCommand command, String destination) {
        return command == StompCommand.SUBSCRIBE && NOTIFICATION_DESTINATION.equals(destination);
    }

    @Override
    public void authorize(StompCommand command, Authentication authentication, String destination) {
        // The shared interceptor has already verified the authenticated connection.
    }
}
