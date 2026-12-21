package com.spring.backend.module.product.sale.service.impl;

import com.spring.backend.module.product.sale.dto.response.SaleScanSessionResponse;
import com.spring.backend.module.product.sale.service.interfaces.SaleScanSessionService;
import org.springframework.stereotype.Service;

import java.time.Duration;
import java.time.Instant;
import java.util.Optional;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.ConcurrentMap;

@Service
public class SaleScanSessionServiceImpl implements SaleScanSessionService {

    private static final Duration SESSION_DURATION = Duration.ofMinutes(30);

    private final ConcurrentMap<UUID, SaleScanSession> sessions = new ConcurrentHashMap<>();

    @Override
    public SaleScanSessionResponse createSession(Long userId) {
        removeExpiredSessions();

        UUID sessionId = UUID.randomUUID();
        Instant expiresAt = Instant.now().plus(SESSION_DURATION);
        sessions.put(sessionId, new SaleScanSession(userId, expiresAt));

        return new SaleScanSessionResponse(sessionId, expiresAt);
    }

    @Override
    public boolean isActive(UUID sessionId) {
        return getValidSession(sessionId) != null;
    }

    @Override
    public Optional<Long> getOwnerUserId(UUID sessionId) {
        SaleScanSession session = getValidSession(sessionId);
        return session == null ? Optional.empty() : Optional.of(session.userId());
    }

    @Override
    public boolean isOwnedBy(UUID sessionId, Long userId) {
        SaleScanSession session = getValidSession(sessionId);
        return session != null && session.userId().equals(userId);
    }

    private SaleScanSession getValidSession(UUID sessionId) {
        SaleScanSession session = sessions.get(sessionId);
        if (session == null) {
            return null;
        }

        if (session.expiresAt().isBefore(Instant.now())) {
            sessions.remove(sessionId, session);
            return null;
        }

        return session;
    }

    @Override
    public boolean closeSession(UUID sessionId, Long userId) {
        SaleScanSession session = sessions.get(sessionId);
        return session != null
                && session.userId().equals(userId)
                && sessions.remove(sessionId, session);
    }

    private void removeExpiredSessions() {
        Instant now = Instant.now();
        sessions.entrySet().removeIf(entry -> entry.getValue().expiresAt().isBefore(now));
    }

    private record SaleScanSession(Long userId, Instant expiresAt) {
    }
}
