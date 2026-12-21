package com.spring.backend.module.product.report.service.interfaces;

import java.time.LocalDate;

public interface ProductSalesReportService {

    byte[] generateProductSalesReport(LocalDate startDate, LocalDate endDate);
}
