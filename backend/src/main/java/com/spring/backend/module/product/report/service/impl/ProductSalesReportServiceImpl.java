package com.spring.backend.module.product.report.service.impl;

import com.spring.backend.module.product.product.entity.ProductEntity;
import com.spring.backend.module.product.report.dto.response.ProductSalesReportRow;
import com.spring.backend.module.product.report.service.interfaces.ProductSalesReportService;
import com.spring.backend.module.product.sale.entity.SaleEntity;
import com.spring.backend.module.product.sale.entity.SaleItemEntity;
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

@Service
@RequiredArgsConstructor
public class ProductSalesReportServiceImpl implements ProductSalesReportService {

    private static final BigDecimal ZERO = BigDecimal.ZERO;
    private static final String TEMPLATE_NAME = "product-sales.jrxml";

    private final SaleRepository saleRepository;
    private final ReportDateRangeHelper reportDateRangeHelper;
    private final JasperReportGenerator jasperReportGenerator;

    @Override
    @Transactional(readOnly = true)
    public byte[] generateProductSalesReport(LocalDate startDate, LocalDate endDate) {
        ReportDateRangeHelper.DateRange dateRange = reportDateRangeHelper.resolve(startDate, endDate);
        Map<Long, ProductSalesAccumulator> groupedProducts = new HashMap<>();

        for (SaleEntity sale : saleRepository.findByCreatedAtGreaterThanEqualAndCreatedAtLessThan(
                dateRange.startInclusive(),
                dateRange.endExclusive()
        )) {
            if (sale.getSaleStatus() == SaleStatus.COMPLETED) {
                addProductSales(sale, groupedProducts);
            }
        }

        List<ProductSalesReportRow> rows = groupedProducts.values().stream()
                .map(ProductSalesAccumulator::toRow)
                .sorted(Comparator.comparing(ProductSalesReportRow::getCategoryName,
                                String.CASE_INSENSITIVE_ORDER)
                        .thenComparing(ProductSalesReportRow::getProductName,
                                String.CASE_INSENSITIVE_ORDER))
                .toList();

        BigDecimal netSales = sum(rows, ProductSalesReportRow::getNetSales);
        BigDecimal discounts = sum(rows, ProductSalesReportRow::getDiscounts);
        BigDecimal costOfGoodsSold = sum(rows, ProductSalesReportRow::getCostOfGoodsSold);
        BigDecimal grossProfit = sum(rows, ProductSalesReportRow::getGrossProfit);

        Map<String, Object> parameters = new HashMap<>();
        reportDateRangeHelper.addDateRangeParameters(parameters, dateRange);
        parameters.put("netSales", netSales);
        parameters.put("discounts", discounts);
        parameters.put("costOfGoodsSold", costOfGoodsSold);
        parameters.put("grossProfit", grossProfit);

        return jasperReportGenerator.generatePdf(TEMPLATE_NAME, parameters, rows);
    }

    private void addProductSales(SaleEntity sale, Map<Long, ProductSalesAccumulator> groupedProducts) {
        BigDecimal remainingDiscount = sale.getDiscount();
        BigDecimal subtotal = sale.getSubTotal();
        List<SaleItemEntity> items = sale.getSaleItems();

        for (int index = 0; index < items.size(); index++) {
            SaleItemEntity item = items.get(index);
            BigDecimal lineTotal = item.getLineTotal();
            BigDecimal discountShare;

            if (index == items.size() - 1) {
                discountShare = remainingDiscount;
            } else if (subtotal.compareTo(ZERO) > 0) {
                discountShare = sale.getDiscount()
                        .multiply(lineTotal)
                        .divide(subtotal, 2, RoundingMode.HALF_UP)
                        .min(remainingDiscount);
            } else {
                discountShare = ZERO;
            }

            remainingDiscount = remainingDiscount.subtract(discountShare);
            ProductEntity product = item.getProduct();
            Long productId = product.getId();
            ProductSalesAccumulator accumulator = groupedProducts.get(productId);

            if (accumulator == null) {
                accumulator = new ProductSalesAccumulator(
                        product.getProductName(),
                        product.getSku(),
                        product.getCategory().getCategoryName()
                );
                groupedProducts.put(productId, accumulator);
            }

            accumulator.add(item, lineTotal, discountShare);
        }
    }

    private BigDecimal sum(
            List<ProductSalesReportRow> rows,
            java.util.function.Function<ProductSalesReportRow, BigDecimal> valueExtractor) {
        return rows.stream()
                .map(valueExtractor)
                .reduce(ZERO, BigDecimal::add);
    }

    private static class ProductSalesAccumulator {

        private final String productName;
        private final String sku;
        private final String categoryName;
        private long quantitySold;
        private BigDecimal grossSales = ZERO;
        private BigDecimal discounts = ZERO;
        private BigDecimal costOfGoodsSold = ZERO;

        private ProductSalesAccumulator(String productName, String sku, String categoryName) {
            this.productName = productName;
            this.sku = sku;
            this.categoryName = categoryName;
        }

        private void add(SaleItemEntity item, BigDecimal lineTotal, BigDecimal discountShare) {
            quantitySold += item.getSaleQuantity();
            grossSales = grossSales.add(lineTotal);
            discounts = discounts.add(discountShare);
            costOfGoodsSold = costOfGoodsSold.add(
                    item.getUnitCost().multiply(BigDecimal.valueOf(item.getSaleQuantity()))
            );
        }

        private ProductSalesReportRow toRow() {
            BigDecimal netSales = grossSales.subtract(discounts);
            BigDecimal grossProfit = netSales.subtract(costOfGoodsSold);
            BigDecimal grossMarginPercent = netSales.compareTo(ZERO) == 0
                    ? ZERO
                    : grossProfit.multiply(BigDecimal.valueOf(100))
                    .divide(netSales, 2, RoundingMode.HALF_UP);

            return ProductSalesReportRow.builder()
                    .productName(productName)
                    .sku(sku)
                    .categoryName(categoryName)
                    .quantitySold(quantitySold)
                    .grossSales(grossSales)
                    .discounts(discounts)
                    .netSales(netSales)
                    .costOfGoodsSold(costOfGoodsSold)
                    .grossProfit(grossProfit)
                    .grossMarginPercent(grossMarginPercent)
                    .build();
        }
    }
}
