package com.spring.backend.module.security.principal;

import java.security.Principal;

/**
 * Identifies a WebSocket session by user id so Spring's user destinations can
 * route notifications without relying on a user's changeable email address.
 */
public record WebSocketPrincipal(Long id) implements Principal {

    @Override
    public String getName() {
        return String.valueOf(id);
    }
}
