package com.spring.backend.module.security.interceptor;

import lombok.RequiredArgsConstructor;
import org.springframework.messaging.Message;
import org.springframework.messaging.MessageChannel;
import org.springframework.messaging.simp.stomp.StompCommand;
import org.springframework.messaging.simp.stomp.StompHeaderAccessor;
import org.springframework.messaging.support.ChannelInterceptor;
import org.springframework.messaging.support.MessageHeaderAccessor;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Component;

import java.util.List;

/** Routes STOMP destination checks to the feature that owns each destination. */
@Component
@RequiredArgsConstructor
public class StompDestinationAuthorizationInterceptor implements ChannelInterceptor {

    private final List<StompDestinationAuthorizationHandler> authorizationHandlers;

    @Override
    public Message<?> preSend(Message<?> message, MessageChannel channel) {
        StompHeaderAccessor accessor = MessageHeaderAccessor.getAccessor(message, StompHeaderAccessor.class);
        if (accessor == null || !isClientDestinationCommand(accessor.getCommand())) {
            return message;
        }

        StompCommand command = accessor.getCommand();
        Authentication authentication = getAuthentication(accessor, command);
        String destination = accessor.getDestination();

        List<StompDestinationAuthorizationHandler> matchingHandlers = authorizationHandlers.stream()
                .filter(handler -> handler.supports(command, destination))
                .toList();
        if (matchingHandlers.size() != 1) {
            throw destinationDenied(command);
        }

        matchingHandlers.get(0).authorize(command, authentication, destination);
        return message;
    }

    private boolean isClientDestinationCommand(StompCommand command) {
        return command == StompCommand.SUBSCRIBE || command == StompCommand.SEND;
    }

    private Authentication getAuthentication(StompHeaderAccessor accessor, StompCommand command) {
        if (accessor.getUser() instanceof Authentication authentication && authentication.isAuthenticated()) {
            return authentication;
        }

        if (command == StompCommand.SUBSCRIBE) {
            throw new BadCredentialsException("A valid connection is required to subscribe.");
        }

        throw new AccessDeniedException("A valid connection is required to send client messages.");
    }

    private AccessDeniedException destinationDenied(StompCommand command) {
        if (command == StompCommand.SUBSCRIBE) {
            return new AccessDeniedException("This queue cannot be subscribed to.");
        }

        return new AccessDeniedException("This destination cannot receive client messages.");
    }
}
