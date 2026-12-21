package com.spring.backend.module.product.sale.dto.response;

import java.time.Instant;
import java.util.UUID;

public record SaleScanSessionResponse(UUID sessionId, Instant expiresAt) {
}
