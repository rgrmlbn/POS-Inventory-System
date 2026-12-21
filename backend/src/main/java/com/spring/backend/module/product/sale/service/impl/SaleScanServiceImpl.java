package com.spring.backend.module.product.sale.service.impl;

import com.spring.backend.module.product.product.dto.response.ProductResponse;
import com.spring.backend.module.product.product.entity.ProductEntity;
import com.spring.backend.module.product.product.mapper.ProductMapper;
import com.spring.backend.module.product.product.repository.ProductRepository;
import com.spring.backend.module.product.sale.dto.response.SaleScanMessage;
import com.spring.backend.module.product.sale.service.interfaces.SaleScanService;
import com.spring.backend.module.product.sale.service.interfaces.SaleScanSessionService;
import lombok.RequiredArgsConstructor;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.UUID;

@Service
@RequiredArgsConstructor
public class SaleScanServiceImpl implements SaleScanService {

    private static final String SCAN_QUEUE = "/queue/sale-scan/";

    private final SaleScanSessionService saleScanSessionService;
    private final ProductRepository productRepository;
    private final ProductMapper productMapper;
    private final SimpMessagingTemplate messagingTemplate;

    @Override
    @Transactional(readOnly = true)
    public void scanBarcode(UUID sessionId, Long userId, String barcode) {
        String destination = SCAN_QUEUE + sessionId;
        Long ownerUserId = saleScanSessionService.getOwnerUserId(sessionId).orElse(null);

        if (ownerUserId == null) {
            sendMessage(userId, destination, new SaleScanMessage(
                    "ERROR",
                    barcode,
                    null,
                    "This sale scan session has expired or is no longer available."
            ));
            return;
        }

        String cleanBarcode = barcode.trim();
        ProductEntity product = productRepository.findByBarcode(cleanBarcode).orElse(null);
        if (product == null) {
            sendToSessionUsers(ownerUserId, userId, destination, new SaleScanMessage(
                    "PRODUCT_NOT_FOUND",
                    cleanBarcode,
                    null,
                    "No product matches this barcode."
            ));
            return;
        }

        ProductResponse productResponse = productMapper.toResponse(product);
        if (productResponse.getAvailableQuantity() == null
                || productResponse.getAvailableQuantity() <= 0) {
            sendToSessionUsers(ownerUserId, userId, destination, new SaleScanMessage(
                    "OUT_OF_STOCK",
                    cleanBarcode,
                    productResponse,
                    "No stock is available for this product."
            ));
            return;
        }

        sendToSessionUsers(ownerUserId, userId, destination, new SaleScanMessage(
                "PRODUCT_SCANNED",
                cleanBarcode,
                productResponse,
                "Product barcode recognized."
        ));
    }

    @Override
    public void closeSession(UUID sessionId, Long userId) {
        if (!saleScanSessionService.closeSession(sessionId, userId)) {
            return;
        }

        sendMessage(userId, SCAN_QUEUE + sessionId, new SaleScanMessage(
                "SESSION_CLOSED",
                "",
                null,
                "The sale screen ended this scan session."
        ));
    }

    private void sendMessage(Long userId, String destination, SaleScanMessage message) {
        messagingTemplate.convertAndSendToUser(String.valueOf(userId), destination, message);
    }

    private void sendToSessionUsers(
            Long ownerUserId,
            Long scannerUserId,
            String destination,
            SaleScanMessage message
    ) {
        sendMessage(ownerUserId, destination, message);
        if (!ownerUserId.equals(scannerUserId)) {
            sendMessage(scannerUserId, destination, message);
        }
    }
}
