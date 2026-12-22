package com.spring.backend.module.product.sale.service.interfaces;

import com.spring.backend.module.product.sale.dto.response.SaleScanEventsResponse;
import com.spring.backend.module.product.sale.dto.response.SaleScanMessage;

import java.util.UUID;

public interface SaleScanService {

    SaleScanMessage scanBarcode(UUID sessionId, String barcode);

    SaleScanEventsResponse getScanEvents(UUID sessionId, Long userId, long afterEventId);
}
