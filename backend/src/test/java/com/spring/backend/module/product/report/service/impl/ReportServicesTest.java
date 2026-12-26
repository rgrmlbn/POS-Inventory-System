package com.spring.backend.module.product.report.service.impl;

import com.spring.backend.module.exception.reports.InvalidReportDateRangeException;
import com.spring.backend.module.product.category.entity.CategoryEntity;
import com.spring.backend.module.product.inventory.entity.InventoryEntity;
import com.spring.backend.module.product.inventory.repository.InventoryRepository;
import com.spring.backend.module.product.product.entity.ProductEntity;
import com.spring.backend.module.product.purchase.entity.PurchaseEntity;
import com.spring.backend.module.product.purchase.repository.PurchaseRepository;
import com.spring.backend.module.product.sale.entity.SaleEntity;
import com.spring.backend.module.product.sale.entity.SaleItemEntity;
import com.spring.backend.module.product.sale.dto.response.SaleDetailedResponse;
import com.spring.backend.module.product.sale.dto.response.SaleItemResponse;
import com.spring.backend.module.product.sale.enums.PaymentMethod;
import com.spring.backend.module.product.sale.enums.SaleStatus;
import com.spring.backend.module.product.sale.repository.SaleRepository;
import com.spring.backend.module.product.sale.service.impl.SaleReceiptServiceImpl;
import com.spring.backend.module.product.sale.service.interfaces.SaleService;
import org.junit.jupiter.api.Test;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.util.List;

import static org.junit.jupiter.api.Assertions.assertArrayEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

class ReportServicesTest {

    @Test
    void generatesPdfReceiptFromSaleDetails() {
        SaleDetailedResponse sale = SaleDetailedResponse.builder()
                .id(1L)
                .receiptNumber("RCP-TEST-001")
                .subtotal(new BigDecimal("20.00"))
                .discount(new BigDecimal("2.00"))
                .totalAmount(new BigDecimal("18.00"))
                .amountPaid(new BigDecimal("20.00"))
                .changeAmount(new BigDecimal("2.00"))
                .paymentMethod(PaymentMethod.CASH)
                .status(SaleStatus.COMPLETED)
                .createdAt(Instant.parse("2026-12-20T10:00:00Z"))
                .items(List.of(SaleItemResponse.builder()
                        .productId(1L)
                        .productName("Coffee")
                        .saleQuantity(2)
                        .unitPrice(new BigDecimal("10.00"))
                        .lineTotal(new BigDecimal("20.00"))
                        .build()))
                .build();
        SaleService saleService = mock(SaleService.class);
        when(saleService.getSaleById(1L)).thenReturn(sale);
        SaleReceiptServiceImpl saleReceiptService = new SaleReceiptServiceImpl(
                saleService,
                new JasperReportGenerator()
        );

        assertPdf(saleReceiptService.generateReceipt(1L));
    }

    @Test
    void generatesPdfForEachReportService() {
        SaleRepository saleRepository = mock(SaleRepository.class);
        PurchaseRepository purchaseRepository = mock(PurchaseRepository.class);
        InventoryRepository inventoryRepository = mock(InventoryRepository.class);
        JasperReportGenerator jasperReportGenerator = new JasperReportGenerator();
        ReportDateRangeHelper reportDateRangeHelper = new ReportDateRangeHelper("UTC");

        ProductEntity product = ProductEntity.builder()
                .productName("Coffee")
                .sku("COF-001")
                .category(CategoryEntity.builder().categoryName("Drinks").build())
                .costPrice(new BigDecimal("5.00"))
                .sellingPrice(new BigDecimal("10.00"))
                .reorderLevel(2)
                .build();
        product.setId(1L);

        SaleEntity sale = createSale(product);
        PurchaseEntity purchase = createPurchase(product);
        InventoryEntity inventory = InventoryEntity.builder()
                .product(product)
                .productQuantity(5)
                .build();

        when(saleRepository.findByCreatedAtGreaterThanEqualAndCreatedAtLessThan(
                any(Instant.class), any(Instant.class))).thenReturn(List.of(sale));
        when(purchaseRepository.findByCreatedAtGreaterThanEqualAndCreatedAtLessThanOrderByCreatedAtAsc(
                any(Instant.class), any(Instant.class))).thenReturn(List.of(purchase));
        when(inventoryRepository.findAllByOrderByProductProductNameAsc()).thenReturn(List.of(inventory));

        SalesSummaryReportServiceImpl salesSummaryReportService = new SalesSummaryReportServiceImpl(
                saleRepository, reportDateRangeHelper, jasperReportGenerator);
        ProductSalesReportServiceImpl productSalesReportService = new ProductSalesReportServiceImpl(
                saleRepository, reportDateRangeHelper, jasperReportGenerator);
        InventoryReportServiceImpl inventoryReportService = new InventoryReportServiceImpl(
                inventoryRepository, jasperReportGenerator);
        PurchasesBySupplierReportServiceImpl purchasesBySupplierReportService =
                new PurchasesBySupplierReportServiceImpl(
                        purchaseRepository, reportDateRangeHelper, jasperReportGenerator);

        LocalDate reportDate = LocalDate.of(2026, 12, 20);

        assertPdf(salesSummaryReportService.generateSalesSummaryReport(reportDate, reportDate));
        assertPdf(productSalesReportService.generateProductSalesReport(reportDate, reportDate));
        assertPdf(inventoryReportService.generateInventoryReport());
        assertPdf(purchasesBySupplierReportService.generatePurchasesBySupplierReport(reportDate, reportDate));
    }

    @Test
    void rejectsDateRangeWhenEndDateIsBeforeStartDate() {
        SalesSummaryReportServiceImpl salesSummaryReportService = new SalesSummaryReportServiceImpl(
                mock(SaleRepository.class),
                new ReportDateRangeHelper("UTC"),
                new JasperReportGenerator()
        );

        assertThrows(
                InvalidReportDateRangeException.class,
                () -> salesSummaryReportService.generateSalesSummaryReport(
                        LocalDate.of(2026, 12, 21),
                        LocalDate.of(2026, 12, 20)
                )
        );
    }

    private SaleEntity createSale(ProductEntity product) {
        SaleEntity sale = SaleEntity.builder()
                .receiptNumber("RCP-TEST")
                .subTotal(new BigDecimal("20.00"))
                .discount(new BigDecimal("2.00"))
                .totalAmount(new BigDecimal("18.00"))
                .amountPaid(new BigDecimal("20.00"))
                .changeAmount(new BigDecimal("2.00"))
                .paymentMethod(PaymentMethod.CASH)
                .saleStatus(SaleStatus.COMPLETED)
                .saleItems(List.of(SaleItemEntity.builder()
                        .product(product)
                        .saleQuantity(2)
                        .unitPrice(new BigDecimal("10.00"))
                        .unitCost(new BigDecimal("5.00"))
                        .lineTotal(new BigDecimal("20.00"))
                        .build()))
                .build();
        sale.setCreatedAt(Instant.parse("2026-12-20T10:00:00Z"));
        return sale;
    }

    private PurchaseEntity createPurchase(ProductEntity product) {
        PurchaseEntity purchase = PurchaseEntity.builder()
                .product(product)
                .purchaseQuantity(5)
                .unitCost(new BigDecimal("5.00"))
                .totalCost(new BigDecimal("25.00"))
                .supplierName("Sample Supplier")
                .build();
        purchase.setCreatedAt(Instant.parse("2026-12-20T09:00:00Z"));
        return purchase;
    }

    private void assertPdf(byte[] report) {
        assertArrayEquals(new byte[]{'%', 'P', 'D', 'F', '-'},
                java.util.Arrays.copyOf(report, 5));
    }
}
