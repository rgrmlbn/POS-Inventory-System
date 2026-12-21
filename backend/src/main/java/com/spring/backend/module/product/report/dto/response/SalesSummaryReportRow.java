package com.spring.backend.module.product.report.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;

import java.math.BigDecimal;
import java.time.LocalDate;

@Getter
@AllArgsConstructor
@Builder
public class SalesSummaryReportRow {

    private LocalDate saleDate;
    private String paymentMethod;
    private Long saleCount;
    private BigDecimal subtotal;
    private BigDecimal discounts;
    private BigDecimal netSales;
    private BigDecimal costOfGoodsSold;
    private BigDecimal grossProfit;
}
