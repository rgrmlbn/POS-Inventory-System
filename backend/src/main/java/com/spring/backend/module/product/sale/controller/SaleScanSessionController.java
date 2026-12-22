package com.spring.backend.module.product.sale.controller;

import com.spring.backend.module.product.sale.dto.request.SaleScanRequest;
import com.spring.backend.module.product.sale.dto.response.SaleScanEventsResponse;
import com.spring.backend.module.product.sale.dto.response.SaleScanMessage;
import com.spring.backend.module.product.sale.dto.response.SaleScanSessionResponse;
import com.spring.backend.module.product.sale.service.interfaces.SaleScanService;
import com.spring.backend.module.product.sale.service.interfaces.SaleScanSessionService;
import com.spring.backend.module.security.util.CurrentUser;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.validation.annotation.Validated;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Min;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/sales/scan-sessions")
@RequiredArgsConstructor
@Validated
public class SaleScanSessionController {

    private final SaleScanSessionService saleScanSessionService;
    private final SaleScanService saleScanService;

    @PostMapping
    @PreAuthorize("hasAuthority('SALE_CREATE')")
    public ResponseEntity<SaleScanSessionResponse> createSession() {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(saleScanSessionService.createSession(CurrentUser.id()));
    }

    @PostMapping("/{sessionId}/scans")
    @PreAuthorize("hasAuthority('SALE_CREATE')")
    public ResponseEntity<SaleScanMessage> scanBarcode(
            @PathVariable UUID sessionId,
            @Valid @RequestBody SaleScanRequest request
    ) {
        return ResponseEntity.ok(saleScanService.scanBarcode(sessionId, request.getBarcode()));
    }

    @GetMapping("/{sessionId}/status")
    @PreAuthorize("hasAuthority('SALE_CREATE')")
    public ResponseEntity<Boolean> isSessionActive(@PathVariable UUID sessionId) {
        return ResponseEntity.ok(saleScanSessionService.isActive(sessionId));
    }

    @GetMapping("/{sessionId}/scans")
    @PreAuthorize("hasAuthority('SALE_CREATE')")
    public ResponseEntity<SaleScanEventsResponse> getScanEvents(
            @PathVariable UUID sessionId,
            @RequestParam(defaultValue = "0") @Min(0) long afterEventId
    ) {
        return ResponseEntity.ok(
                saleScanService.getScanEvents(sessionId, CurrentUser.id(), afterEventId)
        );
    }

    @DeleteMapping("/{sessionId}")
    @PreAuthorize("hasAuthority('SALE_CREATE')")
    public ResponseEntity<Void> closeSession(@PathVariable UUID sessionId) {
        saleScanSessionService.closeSession(sessionId, CurrentUser.id());
        return ResponseEntity.noContent().build();
    }
}
