package com.spring.backend.module.product.report.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;

import java.math.BigDecimal;
import java.time.LocalDate;

@Getter
@AllArgsConstructor
@Builder
public class PurchaseReportRow {

    private String supplierName;
    private LocalDate purchaseDate;
    private String productName;
    private String sku;
    private Integer quantity;
    private BigDecimal unitCost;
    private BigDecimal totalCost;
}
