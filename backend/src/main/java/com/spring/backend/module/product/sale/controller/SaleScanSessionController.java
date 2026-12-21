package com.spring.backend.module.product.sale.controller;

import com.spring.backend.module.product.sale.dto.response.SaleScanSessionResponse;
import com.spring.backend.module.product.sale.service.interfaces.SaleScanService;
import com.spring.backend.module.product.sale.service.interfaces.SaleScanSessionService;
import com.spring.backend.module.security.util.CurrentUser;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.UUID;

@RestController
@RequestMapping("/api/v1/sales/scan-sessions")
@RequiredArgsConstructor
public class SaleScanSessionController {

    private final SaleScanSessionService saleScanSessionService;
    private final SaleScanService saleScanService;

    @PostMapping
    @PreAuthorize("hasAuthority('SALE_CREATE')")
    public ResponseEntity<SaleScanSessionResponse> createSession() {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(saleScanSessionService.createSession(CurrentUser.id()));
    }

    @DeleteMapping("/{sessionId}")
    @PreAuthorize("hasAuthority('SALE_CREATE')")
    public ResponseEntity<Void> closeSession(@PathVariable UUID sessionId) {
        saleScanService.closeSession(sessionId, CurrentUser.id());
        return ResponseEntity.noContent().build();
    }
}
