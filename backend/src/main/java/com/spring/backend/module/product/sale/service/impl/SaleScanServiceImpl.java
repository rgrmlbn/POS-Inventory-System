package com.spring.backend.module.product.sale.service.impl;

import com.spring.backend.module.product.product.dto.response.ProductResponse;
import com.spring.backend.module.product.product.entity.ProductEntity;
import com.spring.backend.module.product.product.mapper.ProductMapper;
import com.spring.backend.module.product.product.repository.ProductRepository;
import com.spring.backend.module.product.sale.dto.response.SaleScanEventsResponse;
import com.spring.backend.module.product.sale.dto.response.SaleScanMessage;
import com.spring.backend.module.product.sale.service.interfaces.SaleScanService;
import com.spring.backend.module.product.sale.service.interfaces.SaleScanSessionService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.UUID;

@Service
@RequiredArgsConstructor
public class SaleScanServiceImpl implements SaleScanService {

    private final SaleScanSessionService saleScanSessionService;
    private final ProductRepository productRepository;
    private final ProductMapper productMapper;

    @Override
    @Transactional(readOnly = true)
    public SaleScanMessage scanBarcode(UUID sessionId, String barcode) {
        if (saleScanSessionService.getOwnerUserId(sessionId).isEmpty()) {
            return new SaleScanMessage(
                    "ERROR",
                    barcode,
                    null,
                    "This sale scan session has expired or is no longer available."
            );
        }

        String cleanBarcode = barcode.trim();
        ProductEntity product = productRepository.findByBarcode(cleanBarcode).orElse(null);
        SaleScanMessage message;
        if (product == null) {
            message = new SaleScanMessage(
                    "PRODUCT_NOT_FOUND",
                    cleanBarcode,
                    null,
                    "No product matches this barcode."
            );
        } else {
            ProductResponse productResponse = productMapper.toResponse(product);
            if (productResponse.getAvailableQuantity() == null
                    || productResponse.getAvailableQuantity() <= 0) {
                message = new SaleScanMessage(
                        "OUT_OF_STOCK",
                        cleanBarcode,
                        productResponse,
                        "No stock is available for this product."
                );
            } else {
                message = new SaleScanMessage(
                        "PRODUCT_SCANNED",
                        cleanBarcode,
                        productResponse,
                        "Product barcode recognized."
                );
            }
        }

        if (!saleScanSessionService.appendScanEvent(sessionId, message)) {
            return new SaleScanMessage(
                    "ERROR",
                    cleanBarcode,
                    null,
                    "This sale scan session has expired or is no longer available."
            );
        }
        return message;
    }

    @Override
    public SaleScanEventsResponse getScanEvents(UUID sessionId, Long userId, long afterEventId) {
        return saleScanSessionService.getScanEvents(sessionId, userId, afterEventId);
    }
}
