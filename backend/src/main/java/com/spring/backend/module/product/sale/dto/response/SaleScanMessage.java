package com.spring.backend.module.product.sale.dto.response;

import com.spring.backend.module.product.product.dto.response.ProductResponse;

public record SaleScanMessage(
        String status,
        String barcode,
        ProductResponse product,
        String message
) {
}
