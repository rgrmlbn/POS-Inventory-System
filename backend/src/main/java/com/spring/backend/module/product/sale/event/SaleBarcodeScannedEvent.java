package com.spring.backend.module.product.sale.event;

import lombok.Builder;

@Builder
public record SaleBarcodeScannedEvent(Long recipientUserId, String barcode) {
}
