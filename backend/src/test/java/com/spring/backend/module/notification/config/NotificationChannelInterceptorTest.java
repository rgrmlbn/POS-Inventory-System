package com.spring.backend.module.notification.config;

import com.spring.backend.module.security.principal.UserPrincipal;
import com.spring.backend.module.security.util.JwtUtil;
import com.spring.backend.module.user.token.service.interfaces.TokenBlacklistService;
import com.spring.backend.module.user.user.service.interfaces.UserIdDetailsService;
import org.junit.jupiter.api.Test;
import org.springframework.messaging.Message;
import org.springframework.messaging.MessageChannel;
import org.springframework.messaging.support.MessageHeaderAccessor;
import org.springframework.messaging.support.MessageBuilder;
import org.springframework.messaging.simp.stomp.StompCommand;
import org.springframework.messaging.simp.stomp.StompHeaderAccessor;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.Authentication;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;

import java.util.List;

import static org.junit.jupiter.api.Assertions.assertSame;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

class NotificationChannelInterceptorTest {

    @Test
    void authenticatesConnectWithTheBearerToken() {
        JwtUtil jwtUtil = mock(JwtUtil.class);
        UserIdDetailsService userIdDetailsService = mock(UserIdDetailsService.class);
        TokenBlacklistService tokenBlacklistService = mock(TokenBlacklistService.class);
        NotificationChannelInterceptor interceptor = new NotificationChannelInterceptor(
                jwtUtil,
                userIdDetailsService,
                tokenBlacklistService
        );
        UserPrincipal principal = mock(UserPrincipal.class);
        when(jwtUtil.extractUserId("valid-access-token")).thenReturn(12L);
        when(userIdDetailsService.loadUserById(12L)).thenReturn(principal);

        StompHeaderAccessor accessor = StompHeaderAccessor.create(StompCommand.CONNECT);
        accessor.addNativeHeader("Authorization", "Bearer valid-access-token");
        accessor.setLeaveMutable(true);
        Message<byte[]> message = MessageBuilder.createMessage(
                new byte[0],
                accessor.getMessageHeaders()
        );

        interceptor.preSend(message, mock(MessageChannel.class));

        StompHeaderAccessor messageAccessor = MessageHeaderAccessor.getAccessor(
                message,
                StompHeaderAccessor.class
        );
        assertSame(principal, ((Authentication) messageAccessor.getUser()).getPrincipal());
        verify(tokenBlacklistService).isBlacklisted("valid-access-token");
    }

    @Test
    void rejectsSubscriptionsOutsideTheNotificationQueue() {
        NotificationChannelInterceptor interceptor = new NotificationChannelInterceptor(
                mock(JwtUtil.class),
                mock(UserIdDetailsService.class),
                mock(TokenBlacklistService.class)
        );
        StompHeaderAccessor accessor = StompHeaderAccessor.create(StompCommand.SUBSCRIBE);
        accessor.setUser(new UsernamePasswordAuthenticationToken("user", "token", List.of()));
        accessor.setDestination("/user/queue/another-user");
        accessor.setLeaveMutable(true);
        Message<byte[]> message = MessageBuilder.createMessage(
                new byte[0],
                accessor.getMessageHeaders()
        );

        assertThrows(
                AccessDeniedException.class,
                () -> interceptor.preSend(message, mock(MessageChannel.class))
        );
    }
}
