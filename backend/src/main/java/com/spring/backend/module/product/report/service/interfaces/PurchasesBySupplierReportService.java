package com.spring.backend.module.product.report.service.interfaces;

import java.time.LocalDate;

public interface PurchasesBySupplierReportService {

    byte[] generatePurchasesBySupplierReport(LocalDate startDate, LocalDate endDate);
}
