package com.spring.backend.module.product.sale.controller;

import com.spring.backend.module.product.sale.dto.request.SaleCreateRequest;
import com.spring.backend.module.product.sale.dto.response.SaleDetailedResponse;
import com.spring.backend.module.product.sale.dto.response.SaleResponse;
import com.spring.backend.module.product.sale.service.interfaces.SaleReceiptService;
import com.spring.backend.module.product.sale.service.interfaces.SaleService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Positive;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.http.ContentDisposition;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;

@RestController
@RequestMapping("/api/v1/sales")
@RequiredArgsConstructor
public class SaleController {

    private final SaleService saleService;
    private final SaleReceiptService saleReceiptService;

    @GetMapping
    @PreAuthorize("hasAuthority('SALE_READ')")
    public ResponseEntity<List<SaleResponse>> getAllSales() {

        return ResponseEntity.ok(saleService.getAllSales());
    }

    @GetMapping("/grossProfit")
    @PreAuthorize("hasAuthority('SALE_READ')")
    public ResponseEntity<BigDecimal> getGrossProfit() {
        return ResponseEntity.ok(saleService.getGrossProfit());
    }

    @GetMapping("/productName")
    @PreAuthorize("hasAuthority('SALE_READ')")
    public ResponseEntity<Page<SaleResponse>> getAllSalesByProductName(
            @RequestParam(required = false) String productName,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {

        return ResponseEntity.ok(saleService.getAllSalesByProductName(productName, page, size));
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAuthority('SALE_READ')")
    public ResponseEntity<SaleDetailedResponse> getSaleById(
            @PathVariable @Positive Long id) {

        return ResponseEntity.ok(saleService.getSaleById(id));
    }

    @GetMapping("/{id}/receipt")
    @PreAuthorize("hasAuthority('SALE_READ')")
    public ResponseEntity<byte[]> generateSaleReceipt(@PathVariable @Positive Long id) {
        return ResponseEntity.ok()
                .contentType(MediaType.APPLICATION_PDF)
                .header(HttpHeaders.CONTENT_DISPOSITION,
                        ContentDisposition.attachment().filename("sale-receipt-" + id + ".pdf").build().toString())
                .body(saleReceiptService.generateReceipt(id));
    }

    @PostMapping("/create")
    @PreAuthorize("hasAuthority('SALE_CREATE')")
    public ResponseEntity<SaleResponse> createSale(@Valid @RequestBody SaleCreateRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(saleService.createSale(request));
    }
}
