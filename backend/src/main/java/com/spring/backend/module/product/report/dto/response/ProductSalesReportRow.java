package com.spring.backend.module.product.report.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;

import java.math.BigDecimal;

@Getter
@AllArgsConstructor
@Builder
public class ProductSalesReportRow {

    private String productName;
    private String sku;
    private String categoryName;
    private Long quantitySold;
    private BigDecimal grossSales;
    private BigDecimal discounts;
    private BigDecimal netSales;
    private BigDecimal costOfGoodsSold;
    private BigDecimal grossProfit;
    private BigDecimal grossMarginPercent;
}
