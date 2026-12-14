package com.spring.backend.module.security.interceptor;

import com.spring.backend.module.security.principal.UserPrincipal;
import com.spring.backend.module.security.principal.WebSocketPrincipal;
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
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Component;

/**
 * Authenticates STOMP connections with the same bearer JWT used by the REST API.
 * Client connections can only subscribe to their own notification queue.
 */
@Component
@RequiredArgsConstructor
public class StompAuthenticationInterceptor implements ChannelInterceptor {

    private static final String BEARER_PREFIX = "Bearer ";
    private static final String NOTIFICATION_DESTINATION = "/user/queue/notifications";

    private final JwtUtil jwtUtil;
    private final UserIdDetailsService userIdDetailsService;
    private final TokenBlacklistService tokenBlacklistService;

    @Override
    public Message<?> preSend(Message<?> message, MessageChannel channel) {
        StompHeaderAccessor accessor = MessageHeaderAccessor.getAccessor(message, StompHeaderAccessor.class);

        if (accessor == null || accessor.getCommand() == null) {
            return message;
        }

        if (accessor.getCommand() == StompCommand.CONNECT) {
            authenticate(accessor);
        } else if (accessor.getCommand() == StompCommand.SUBSCRIBE) {
            authorizeSubscription(accessor);
        } else if (accessor.getCommand() == StompCommand.SEND) {
            throw new AccessDeniedException("Client messages are not supported.");
        }

        return message;
    }

    private void authenticate(StompHeaderAccessor accessor) {
        String authorizationHeader = accessor.getFirstNativeHeader("Authorization");
        if (authorizationHeader == null) {
            authorizationHeader = accessor.getFirstNativeHeader("authorization");
        }

        if (authorizationHeader == null || !authorizationHeader.startsWith(BEARER_PREFIX)) {
            throw new BadCredentialsException("A bearer token is required to connect.");
        }

        String jwt = authorizationHeader.substring(BEARER_PREFIX.length());
        if (tokenBlacklistService.isBlacklisted(jwt)) {
            throw new BadCredentialsException("The bearer token is no longer valid.");
        }

        Long userId;
        try {
            userId = jwtUtil.extractUserId(jwt);
        } catch (JwtException | IllegalArgumentException exception) {
            throw new BadCredentialsException("The bearer token is invalid or expired.", exception);
        }

        UserPrincipal userPrincipal;
        try {
            userPrincipal = userIdDetailsService.loadUserById(userId);
        } catch (UsernameNotFoundException exception) {
            throw new BadCredentialsException("The bearer token does not belong to an active user.", exception);
        }

        Authentication authentication = new UsernamePasswordAuthenticationToken(
                new WebSocketPrincipal(userId),
                null,
                userPrincipal.getAuthorities()
        );
        accessor.setUser(authentication);
    }

    private void authorizeSubscription(StompHeaderAccessor accessor) {
        if (!(accessor.getUser() instanceof Authentication authentication) || !authentication.isAuthenticated()) {
            throw new BadCredentialsException("A valid connection is required to subscribe.");
        }

        if (!NOTIFICATION_DESTINATION.equals(accessor.getDestination())) {
            throw new AccessDeniedException("Only the notification queue can be subscribed to.");
        }
    }
}
