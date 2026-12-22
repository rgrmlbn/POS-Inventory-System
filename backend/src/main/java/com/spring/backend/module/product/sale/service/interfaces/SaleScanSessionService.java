package com.spring.backend.module.product.sale.service.interfaces;

import com.spring.backend.module.product.sale.dto.response.SaleScanSessionResponse;
import com.spring.backend.module.product.sale.dto.response.SaleScanEventsResponse;
import com.spring.backend.module.product.sale.dto.response.SaleScanMessage;

import java.util.Optional;
import java.util.UUID;

public interface SaleScanSessionService {

    SaleScanSessionResponse createSession(Long userId);

    boolean isActive(UUID sessionId);

    Optional<Long> getOwnerUserId(UUID sessionId);

    boolean closeSession(UUID sessionId, Long userId);

    boolean appendScanEvent(UUID sessionId, SaleScanMessage message);

    SaleScanEventsResponse getScanEvents(UUID sessionId, Long userId, long afterEventId);
}
