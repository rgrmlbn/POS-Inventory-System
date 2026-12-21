package com.spring.backend.module.product.report.service.impl;

import com.spring.backend.module.product.report.dto.response.SalesSummaryReportRow;
import com.spring.backend.module.product.report.service.interfaces.SalesSummaryReportService;
import com.spring.backend.module.product.sale.entity.SaleEntity;
import com.spring.backend.module.product.sale.enums.SaleStatus;
import com.spring.backend.module.product.sale.repository.SaleRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.util.Comparator;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.TreeMap;

@Service
@RequiredArgsConstructor
public class SalesSummaryReportServiceImpl implements SalesSummaryReportService {

    private static final BigDecimal ZERO = BigDecimal.ZERO;
    private static final String TEMPLATE_NAME = "sales-summary.jrxml";

    private final SaleRepository saleRepository;
    private final ReportDateRangeHelper reportDateRangeHelper;
    private final JasperReportGenerator jasperReportGenerator;

    @Override
    @Transactional(readOnly = true)
    public byte[] generateSalesSummaryReport(LocalDate startDate, LocalDate endDate) {
        ReportDateRangeHelper.DateRange dateRange = reportDateRangeHelper.resolve(startDate, endDate);
        List<SaleEntity> sales = saleRepository.findByCreatedAtGreaterThanEqualAndCreatedAtLessThan(
                dateRange.startInclusive(),
                dateRange.endExclusive()
        );

        Map<SalesSummaryKey, SalesSummaryAccumulator> groupedSales = new TreeMap<>(
                Comparator.comparing(SalesSummaryKey::saleDate)
                        .thenComparing(SalesSummaryKey::paymentMethod)
        );
        long voidedSaleCount = 0;
        BigDecimal voidedSaleTotal = ZERO;
        SalesSummaryAccumulator totals = new SalesSummaryAccumulator();

        for (SaleEntity sale : sales) {
            if (sale.getSaleStatus() == SaleStatus.VOIDED) {
                voidedSaleCount++;
                voidedSaleTotal = voidedSaleTotal.add(sale.getTotalAmount());
                continue;
            }

            BigDecimal costOfGoodsSold = getCostOfGoodsSold(sale);
            SalesSummaryKey key = new SalesSummaryKey(
                    reportDateRangeHelper.toLocalDate(sale.getCreatedAt()),
                    sale.getPaymentMethod().name()
            );
            SalesSummaryAccumulator groupedSale = groupedSales.get(key);

            if (groupedSale == null) {
                groupedSale = new SalesSummaryAccumulator();
                groupedSales.put(key, groupedSale);
            }

            groupedSale.add(sale, costOfGoodsSold);
            totals.add(sale, costOfGoodsSold);
        }

        List<SalesSummaryReportRow> rows = groupedSales.entrySet().stream()
                .map(entry -> entry.getValue().toRow(entry.getKey()))
                .toList();

        Map<String, Object> parameters = new HashMap<>();
        reportDateRangeHelper.addDateRangeParameters(parameters, dateRange);
        parameters.put("saleCount", totals.saleCount);
        parameters.put("subtotal", totals.subtotal);
        parameters.put("discounts", totals.discounts);
        parameters.put("netSales", totals.netSales);
        parameters.put("costOfGoodsSold", totals.costOfGoodsSold);
        parameters.put("grossProfit", totals.grossProfit);
        parameters.put("grossMarginPercent", calculateMargin(totals.grossProfit, totals.netSales));
        parameters.put("voidedSaleCount", voidedSaleCount);
        parameters.put("voidedSaleTotal", voidedSaleTotal);

        return jasperReportGenerator.generatePdf(TEMPLATE_NAME, parameters, rows);
    }

    private BigDecimal getCostOfGoodsSold(SaleEntity sale) {
        return sale.getSaleItems().stream()
                .map(item -> item.getUnitCost().multiply(BigDecimal.valueOf(item.getSaleQuantity())))
                .reduce(ZERO, BigDecimal::add);
    }

    private BigDecimal calculateMargin(BigDecimal grossProfit, BigDecimal netSales) {
        if (netSales.compareTo(ZERO) == 0) {
            return ZERO;
        }
        return grossProfit.multiply(BigDecimal.valueOf(100))
                .divide(netSales, 2, RoundingMode.HALF_UP);
    }

    private record SalesSummaryKey(LocalDate saleDate, String paymentMethod) {
    }

    private static class SalesSummaryAccumulator {

        private long saleCount;
        private BigDecimal subtotal = ZERO;
        private BigDecimal discounts = ZERO;
        private BigDecimal netSales = ZERO;
        private BigDecimal costOfGoodsSold = ZERO;
        private BigDecimal grossProfit = ZERO;

        private void add(SaleEntity sale, BigDecimal cost) {
            saleCount++;
            subtotal = subtotal.add(sale.getSubTotal());
            discounts = discounts.add(sale.getDiscount());
            netSales = netSales.add(sale.getTotalAmount());
            costOfGoodsSold = costOfGoodsSold.add(cost);
            grossProfit = grossProfit.add(sale.getTotalAmount().subtract(cost));
        }

        private SalesSummaryReportRow toRow(SalesSummaryKey key) {
            return SalesSummaryReportRow.builder()
                    .saleDate(key.saleDate())
                    .paymentMethod(key.paymentMethod())
                    .saleCount(saleCount)
                    .subtotal(subtotal)
                    .discounts(discounts)
                    .netSales(netSales)
                    .costOfGoodsSold(costOfGoodsSold)
                    .grossProfit(grossProfit)
                    .build();
        }
    }
}
