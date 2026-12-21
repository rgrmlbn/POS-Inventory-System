package com.spring.backend.module.product.sale.controller;

import com.spring.backend.module.product.sale.dto.request.SaleScanRequest;
import com.spring.backend.module.product.sale.service.interfaces.SaleScanService;
import com.spring.backend.module.security.principal.WebSocketPrincipal;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.messaging.handler.annotation.DestinationVariable;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.Payload;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Controller;
import org.springframework.validation.annotation.Validated;

import java.security.Principal;
import java.util.UUID;

@Controller
@Validated
@RequiredArgsConstructor
public class SaleScanWebSocketController {

    private final SaleScanService saleScanService;

    @MessageMapping("/sale-scan/{sessionId}/barcode")
    public void scanBarcode(
            @DestinationVariable UUID sessionId,
            @Valid @Payload SaleScanRequest request,
            Principal principal
    ) {
        if (!(principal instanceof org.springframework.security.core.Authentication authentication)
                || !(authentication.getPrincipal() instanceof WebSocketPrincipal webSocketPrincipal)) {
            throw new AccessDeniedException("A valid user connection is required to scan products.");
        }

        saleScanService.scanBarcode(sessionId, webSocketPrincipal.id(), request.getBarcode());
    }
}
