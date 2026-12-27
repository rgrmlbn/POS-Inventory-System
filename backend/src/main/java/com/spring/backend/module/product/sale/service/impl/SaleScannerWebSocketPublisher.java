package com.spring.backend.module.product.sale.service.impl;

import com.spring.backend.module.product.sale.config.SaleScannerWebSocketDestinations;
import com.spring.backend.module.product.sale.dto.response.SaleBarcodeScanResponse;
import com.spring.backend.module.product.sale.event.SaleBarcodeScannedEvent;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.context.event.EventListener;
import org.springframework.messaging.MessagingException;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
@Slf4j
public class SaleScannerWebSocketPublisher {

    private final SimpMessagingTemplate messagingTemplate;

    @EventListener
    public void publishBarcodeScan(SaleBarcodeScannedEvent event) {
        try {
            messagingTemplate.convertAndSendToUser(
                    event.recipientUserId().toString(),
                    SaleScannerWebSocketDestinations.SALE_SCANS_QUEUE,
                    SaleBarcodeScanResponse.builder()
                            .barcode(event.barcode())
                            .build()
            );
        } catch (MessagingException exception) {
            log.error(
                    "Could not publish barcode scan for user {}.",
                    event.recipientUserId(),
                    exception
            );
        }
    }
}
