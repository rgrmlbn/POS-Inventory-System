package com.spring.backend.module.product.report.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;

import java.math.BigDecimal;

@Getter
@AllArgsConstructor
@Builder
public class InventoryReportRow {

    private String productName;
    private String sku;
    private String categoryName;
    private Integer quantityOnHand;
    private Integer reorderLevel;
    private String stockStatus;
    private BigDecimal unitCost;
    private BigDecimal sellingPrice;
    private BigDecimal inventoryCostValue;
    private BigDecimal inventoryRetailValue;
}
