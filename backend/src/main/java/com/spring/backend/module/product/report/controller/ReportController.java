package com.spring.backend.module.product.report.controller;

import com.spring.backend.module.product.report.service.interfaces.InventoryReportService;
import com.spring.backend.module.product.report.service.interfaces.ProductSalesReportService;
import com.spring.backend.module.product.report.service.interfaces.PurchasesBySupplierReportService;
import com.spring.backend.module.product.report.service.interfaces.SalesSummaryReportService;
import jakarta.validation.constraints.NotNull;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ContentDisposition;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDate;

@RestController
@RequestMapping("/api/v1/reports")
@RequiredArgsConstructor
@Validated
public class ReportController {

    private final SalesSummaryReportService salesSummaryReportService;
    private final ProductSalesReportService productSalesReportService;
    private final InventoryReportService inventoryReportService;
    private final PurchasesBySupplierReportService purchasesBySupplierReportService;

    @GetMapping("/sales-summary")
    @PreAuthorize("hasAuthority('SALE_READ')")
    public ResponseEntity<byte[]> generateSalesSummaryReport(
            @RequestParam @NotNull @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam @NotNull @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate) {

        return  createPdfResponse(
                "sales-summary-" + startDate + "-to-" + endDate + ".pdf",
                salesSummaryReportService.generateSalesSummaryReport(startDate, endDate)
        );
    }

    @GetMapping("/sales-by-product")
    @PreAuthorize("hasAuthority('SALE_READ')")
    public ResponseEntity<byte[]> generateProductSalesReport(
            @RequestParam @NotNull @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam @NotNull @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate) {

        return createPdfResponse(
                "sales-by-product-" + startDate + "-to-" + endDate + ".pdf",
                productSalesReportService.generateProductSalesReport(startDate, endDate)
        );
    }

    @GetMapping("/inventory-reorder")
    @PreAuthorize("hasAuthority('INVENTORY_READ')")
    public ResponseEntity<byte[]> generateInventoryReport() {
        return createPdfResponse(
                "inventory-reorder.pdf",
                inventoryReportService.generateInventoryReport()
        );
    }

    @GetMapping("/purchases-by-supplier")
    @PreAuthorize("hasAuthority('PURCHASE_READ')")
    public ResponseEntity<byte[]> generatePurchasesBySupplierReport(
            @RequestParam @NotNull @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam @NotNull @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate) {

        return createPdfResponse(
                "purchases-by-supplier-" + startDate + "-to-" + endDate + ".pdf",
                purchasesBySupplierReportService.generatePurchasesBySupplierReport(startDate, endDate)
        );
    }

    private ResponseEntity<byte[]> createPdfResponse(String filename, byte[] report) {
        return ResponseEntity.ok()
                .contentType(MediaType.APPLICATION_PDF)
                .header(HttpHeaders.CONTENT_DISPOSITION,
                        ContentDisposition.attachment().filename(filename).build().toString())
                .body(report);
    }
}
