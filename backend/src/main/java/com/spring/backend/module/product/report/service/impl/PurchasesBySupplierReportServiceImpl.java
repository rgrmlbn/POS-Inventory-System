package com.spring.backend.module.product.report.service.impl;

import com.spring.backend.module.product.purchase.entity.PurchaseEntity;
import com.spring.backend.module.product.purchase.repository.PurchaseRepository;
import com.spring.backend.module.product.report.dto.response.PurchaseReportRow;
import com.spring.backend.module.product.report.service.interfaces.PurchasesBySupplierReportService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.Comparator;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class        PurchasesBySupplierReportServiceImpl implements PurchasesBySupplierReportService {

    private static final BigDecimal ZERO = BigDecimal.ZERO;
    private static final String TEMPLATE_NAME = "purchases-by-supplier.jrxml";

    private final PurchaseRepository purchaseRepository;
    private final ReportDateRangeHelper reportDateRangeHelper;
    private final JasperReportGenerator jasperReportGenerator;

    @Override
    @Transactional(readOnly = true)
    public byte[] generatePurchasesBySupplierReport(LocalDate startDate, LocalDate endDate) {
        ReportDateRangeHelper.DateRange dateRange = reportDateRangeHelper.resolve(startDate, endDate);
        List<PurchaseEntity> purchases = purchaseRepository
                .findByCreatedAtGreaterThanEqualAndCreatedAtLessThanOrderByCreatedAtAsc(
                        dateRange.startInclusive(),
                        dateRange.endExclusive()
                );
        List<PurchaseReportRow> rows = purchases.stream()
                .map(purchase -> PurchaseReportRow.builder()
                        .supplierName(purchase.getSupplierName())
                        .purchaseDate(reportDateRangeHelper.toLocalDate(purchase.getCreatedAt()))
                        .productName(purchase.getProduct().getProductName())
                        .sku(purchase.getProduct().getSku())
                        .quantity(purchase.getPurchaseQuantity())
                        .unitCost(purchase.getUnitCost())
                        .totalCost(purchase.getTotalCost())
                        .build())
                .sorted(Comparator.comparing(PurchaseReportRow::getSupplierName,
                                String.CASE_INSENSITIVE_ORDER)
                        .thenComparing(PurchaseReportRow::getPurchaseDate)
                        .thenComparing(PurchaseReportRow::getProductName,
                                String.CASE_INSENSITIVE_ORDER))
                .toList();

        long totalQuantity = rows.stream()
                .map(PurchaseReportRow::getQuantity)
                .mapToLong(Integer::longValue)
                .sum();
        BigDecimal totalCost = rows.stream()
                .map(PurchaseReportRow::getTotalCost)
                .reduce(ZERO, BigDecimal::add);

        Map<String, Object> parameters = new HashMap<>();
        reportDateRangeHelper.addDateRangeParameters(parameters, dateRange);
        parameters.put("purchaseCount", (long) rows.size());
        parameters.put("totalQuantity", totalQuantity);
        parameters.put("totalCost", totalCost);

        return jasperReportGenerator.generatePdf(TEMPLATE_NAME, parameters, rows);
    }
}
