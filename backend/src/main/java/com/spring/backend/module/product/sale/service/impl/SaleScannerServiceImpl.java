package com.spring.backend.module.product.sale.service.impl;

import com.spring.backend.module.product.sale.event.SaleBarcodeScannedEvent;
import com.spring.backend.module.product.sale.service.interfaces.SaleScannerService;
import lombok.RequiredArgsConstructor;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class SaleScannerServiceImpl implements SaleScannerService {

    private final ApplicationEventPublisher applicationEventPublisher;

    @Override
    public void scanBarcode(Long recipientUserId, String barcode) {
        applicationEventPublisher.publishEvent(
                SaleBarcodeScannedEvent.builder()
                        .recipientUserId(recipientUserId)
                        .barcode(barcode.trim())
                        .build()
        );
    }
}
