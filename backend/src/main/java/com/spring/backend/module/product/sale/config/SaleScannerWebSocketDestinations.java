package com.spring.backend.module.product.sale.config;

import com.spring.backend.module.config.WebSocketConfig;

public final class SaleScannerWebSocketDestinations {

    public static final String SALE_SCANS_QUEUE =
            WebSocketConfig.BROKER_PREFIX + "/sale-scans";
    public static final String USER_SALE_SCANS_DESTINATION =
            WebSocketConfig.USER_PREFIX + SALE_SCANS_QUEUE;

    private SaleScannerWebSocketDestinations() {
    }
}
