package com.spring.backend.module.product.sale.service.interfaces;

import java.util.UUID;

public interface SaleScanService {

    void scanBarcode(UUID sessionId, Long userId, String barcode);

    void closeSession(UUID sessionId, Long userId);
}
