package com.spring.backend.module.product.sale.service.impl;

import com.spring.backend.module.product.sale.dto.response.SaleScanSessionResponse;
import com.spring.backend.module.product.sale.dto.response.SaleScanEventResponse;
import com.spring.backend.module.product.sale.dto.response.SaleScanEventsResponse;
import com.spring.backend.module.product.sale.dto.response.SaleScanMessage;
import com.spring.backend.module.product.sale.service.interfaces.SaleScanSessionService;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;

import java.time.Duration;
import java.time.Instant;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.ConcurrentLinkedQueue;
import java.util.concurrent.ConcurrentMap;
import java.util.concurrent.atomic.AtomicLong;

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
        return session == null ? Optional.empty() : Optional.of(session.userId);
    }

    private SaleScanSession getValidSession(UUID sessionId) {
        SaleScanSession session = sessions.get(sessionId);
        if (session == null) {
            return null;
        }

        if (session.expiresAt.isBefore(Instant.now())) {
            sessions.remove(sessionId, session);
            return null;
        }

        return session;
    }

    @Override
    public boolean closeSession(UUID sessionId, Long userId) {
        SaleScanSession session = sessions.get(sessionId);
        return session != null
                && session.userId.equals(userId)
                && sessions.remove(sessionId, session);
    }

    @Override
    public boolean appendScanEvent(UUID sessionId, SaleScanMessage message) {
        SaleScanSession session = getValidSession(sessionId);
        if (session == null) {
            return false;
        }

        synchronized (session) {
            long eventId = session.nextEventId.incrementAndGet();
            session.events.add(new SaleScanEventResponse(eventId, message));
        }
        return true;
    }

    @Override
    public SaleScanEventsResponse getScanEvents(UUID sessionId, Long userId, long afterEventId) {
        SaleScanSession session = getValidSession(sessionId);
        if (session == null) {
            return new SaleScanEventsResponse(false, afterEventId, List.of());
        }
        if (!session.userId.equals(userId)) {
            throw new AccessDeniedException("This scan session belongs to another user.");
        }

        List<SaleScanEventResponse> newEvents = session.events.stream()
                .filter(event -> event.id() > afterEventId)
                .toList();
        long cursor = newEvents.isEmpty()
                ? afterEventId
                : newEvents.get(newEvents.size() - 1).id();

        return new SaleScanEventsResponse(true, cursor, newEvents);
    }

    private void removeExpiredSessions() {
        Instant now = Instant.now();
        sessions.entrySet().removeIf(entry -> entry.getValue().expiresAt.isBefore(now));
    }

    private static final class SaleScanSession {
        private final Long userId;
        private final Instant expiresAt;
        private final AtomicLong nextEventId = new AtomicLong();
        private final ConcurrentLinkedQueue<SaleScanEventResponse> events = new ConcurrentLinkedQueue<>();

        private SaleScanSession(Long userId, Instant expiresAt) {
            this.userId = userId;
            this.expiresAt = expiresAt;
        }
    }
}
