package com.spring.backend.module.product.sale.controller;

import com.spring.backend.module.product.sale.dto.request.SaleBarcodeScanRequest;
import com.spring.backend.module.product.sale.service.interfaces.SaleScannerService;
import com.spring.backend.module.security.util.CurrentUser;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/sales/scanner")
@RequiredArgsConstructor
public class SaleScannerController {

    private final SaleScannerService saleScannerService;

    @PostMapping("/barcode")
    @PreAuthorize("hasAuthority('REPORT_READ')")
    public ResponseEntity<Void> scanBarcode(
            @Valid @RequestBody SaleBarcodeScanRequest request) {
        saleScannerService.scanBarcode(CurrentUser.id(), request.getBarcode());
        return ResponseEntity.accepted().build();
    }
}
