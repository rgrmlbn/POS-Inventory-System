package com.spring.backend.module.notification.config;

import com.spring.backend.module.security.principal.UserPrincipal;
import com.spring.backend.module.security.util.JwtUtil;
import com.spring.backend.module.user.token.service.interfaces.TokenBlacklistService;
import com.spring.backend.module.user.user.service.interfaces.UserIdDetailsService;
import io.jsonwebtoken.JwtException;
import lombok.RequiredArgsConstructor;
import org.springframework.messaging.Message;
import org.springframework.messaging.MessageChannel;
import org.springframework.messaging.simp.stomp.StompCommand;
import org.springframework.messaging.simp.stomp.StompHeaderAccessor;
import org.springframework.messaging.support.ChannelInterceptor;
import org.springframework.messaging.support.MessageHeaderAccessor;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class NotificationChannelInterceptor implements ChannelInterceptor {

    private final JwtUtil jwtUtil;
    private final UserIdDetailsService userIdDetailsService;
    private final TokenBlacklistService tokenBlacklistService;

    @Override
    public Message<?> preSend(Message<?> message, MessageChannel channel) {
        StompHeaderAccessor accessor = MessageHeaderAccessor.getAccessor(
                message,
                StompHeaderAccessor.class
        );
        if (accessor == null || accessor.getCommand() == null) {
            return message;
        }

        StompCommand command = accessor.getCommand();
        if (command == StompCommand.CONNECT || command == StompCommand.STOMP) {
            accessor.setUser(authenticate(accessor));
            return message;
        }

        if (accessor.getUser() == null) {
            throw new AccessDeniedException("WebSocket connection is not authenticated.");
        }

        if (command == StompCommand.SUBSCRIBE
                && !NotificationWebSocketConfig.USER_NOTIFICATIONS_DESTINATION.equals(
                accessor.getDestination())) {
            throw new AccessDeniedException("Subscription is not allowed.");
        }

        if (command == StompCommand.SEND) {
            throw new AccessDeniedException("Sending WebSocket messages is not allowed.");
        }

        return message;
    }

    private Authentication authenticate(StompHeaderAccessor accessor) {
        String authorizationHeader = accessor.getFirstNativeHeader("Authorization");
        if (authorizationHeader == null || !authorizationHeader.startsWith("Bearer ")) {
            throw new AccessDeniedException("A bearer token is required.");
        }

        String token = authorizationHeader.substring("Bearer ".length());
        if (token.isBlank() || tokenBlacklistService.isBlacklisted(token)) {
            throw new AccessDeniedException("The access token is invalid.");
        }

        Long userId;
        try {
            userId = jwtUtil.extractUserId(token);
        } catch (JwtException | IllegalArgumentException exception) {
            throw new AccessDeniedException("The access token is invalid.");
        }

        UserPrincipal principal;
        try {
            principal = userIdDetailsService.loadUserById(userId);
        } catch (UsernameNotFoundException exception) {
            throw new AccessDeniedException("The access token is invalid.");
        }

        return new UsernamePasswordAuthenticationToken(
                userId.toString(),
                token,
                principal.getAuthorities()
        );
    }
}
