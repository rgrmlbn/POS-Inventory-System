package com.spring.backend.module.security.interceptor;

import com.spring.backend.module.security.principal.UserPrincipal;
import com.spring.backend.module.security.principal.WebSocketPrincipal;
import com.spring.backend.module.security.util.JwtUtil;
import com.spring.backend.module.product.sale.service.interfaces.SaleScanSessionService;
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
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Component;

import java.util.UUID;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/**
 * Authenticates STOMP connections with the same bearer JWT used by the REST API.
 * Client connections can subscribe only to their own queues and can send
 * barcode messages for their authenticated sale scan sessions.
 */
@Component
@RequiredArgsConstructor
public class StompAuthenticationInterceptor implements ChannelInterceptor {

    private static final String BEARER_PREFIX = "Bearer ";
    private static final String NOTIFICATION_DESTINATION = "/user/queue/notifications";
    private static final Pattern SALE_SCAN_SUBSCRIPTION =
            Pattern.compile("^/user/queue/sale-scan/([0-9a-fA-F-]{36})$");
    private static final Pattern SALE_SCAN_SEND =
            Pattern.compile("^/app/sale-scan/([0-9a-fA-F-]{36})/barcode$");
    private static final String SALE_CREATE_PERMISSION = "SALE_CREATE";

    private final JwtUtil jwtUtil;
    private final UserIdDetailsService userIdDetailsService;
    private final TokenBlacklistService tokenBlacklistService;
    private final SaleScanSessionService saleScanSessionService;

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
            authorizeSend(accessor);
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

        String destination = accessor.getDestination();
        if (NOTIFICATION_DESTINATION.equals(destination)) {
            return;
        }

        Matcher matcher = SALE_SCAN_SUBSCRIPTION.matcher(destination == null ? "" : destination);
        if (!matcher.matches() || !hasSaleCreatePermission(authentication)) {
            throw new AccessDeniedException("This queue cannot be subscribed to.");
        }

        UUID sessionId = UUID.fromString(matcher.group(1));
        Long userId = getUserId(authentication);
        if (!saleScanSessionService.isOwnedBy(sessionId, userId)) {
            throw new AccessDeniedException("This sale scan session is not available to this user.");
        }
    }

    private void authorizeSend(StompHeaderAccessor accessor) {
        if (!(accessor.getUser() instanceof Authentication authentication)
                || !authentication.isAuthenticated()
                || !hasSaleCreatePermission(authentication)) {
            throw new AccessDeniedException("Sale creation permission is required to scan products.");
        }

        String destination = accessor.getDestination();
        if (destination == null || !SALE_SCAN_SEND.matcher(destination).matches()) {
            throw new AccessDeniedException("This destination cannot receive client messages.");
        }
    }

    private boolean hasSaleCreatePermission(Authentication authentication) {
        return authentication.getAuthorities().stream()
                .map(GrantedAuthority::getAuthority)
                .anyMatch(SALE_CREATE_PERMISSION::equals);
    }

    private Long getUserId(Authentication authentication) {
        if (authentication.getPrincipal() instanceof WebSocketPrincipal principal) {
            return principal.id();
        }

        throw new BadCredentialsException("The connected user could not be identified.");
    }
}
