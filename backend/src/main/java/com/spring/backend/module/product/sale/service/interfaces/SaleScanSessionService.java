package com.spring.backend.module.product.sale.service.interfaces;

import com.spring.backend.module.product.sale.dto.response.SaleScanSessionResponse;

import java.util.UUID;

public interface SaleScanSessionService {

    SaleScanSessionResponse createSession(Long userId);

    boolean isOwnedBy(UUID sessionId, Long userId);

    boolean closeSession(UUID sessionId, Long userId);
}
