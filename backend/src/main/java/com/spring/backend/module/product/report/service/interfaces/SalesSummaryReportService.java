package com.spring.backend.module.product.report.service.interfaces;

import java.time.LocalDate;

public interface SalesSummaryReportService {

    byte[] generateSalesSummaryReport(LocalDate startDate, LocalDate endDate);
}
