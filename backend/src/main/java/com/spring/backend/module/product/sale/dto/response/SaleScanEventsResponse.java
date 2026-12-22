package com.spring.backend.module.product.sale.dto.response;

import java.util.List;

public record SaleScanEventsResponse(
        boolean active,
        long cursor,
        List<SaleScanEventResponse> events
) {
}
