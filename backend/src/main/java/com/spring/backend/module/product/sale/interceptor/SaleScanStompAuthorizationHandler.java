package com.spring.backend.module.product.sale.interceptor;

import com.spring.backend.module.product.sale.service.interfaces.SaleScanSessionService;
import com.spring.backend.module.security.interceptor.StompDestinationAuthorizationHandler;
import lombok.RequiredArgsConstructor;
import org.springframework.messaging.simp.stomp.StompCommand;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.stereotype.Component;

import java.util.UUID;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/** Authorizes subscriptions and barcode messages for sale scan sessions. */
@Component
@RequiredArgsConstructor
public class SaleScanStompAuthorizationHandler implements StompDestinationAuthorizationHandler {

    private static final Pattern SALE_SCAN_SUBSCRIPTION =
            Pattern.compile("^/user/queue/sale-scan/([0-9a-fA-F-]{36})$");
    private static final Pattern SALE_SCAN_SEND =
            Pattern.compile("^/app/sale-scan/([0-9a-fA-F-]{36})/barcode$");
    private static final String SALE_CREATE_PERMISSION = "SALE_CREATE";

    private final SaleScanSessionService saleScanSessionService;

    @Override
    public boolean supports(StompCommand command, String destination) {
        String candidate = destination == null ? "" : destination;
        return switch (command) {
            case SUBSCRIBE -> SALE_SCAN_SUBSCRIPTION.matcher(candidate).matches();
            case SEND -> SALE_SCAN_SEND.matcher(candidate).matches();
            default -> false;
        };
    }

    @Override
    public void authorize(StompCommand command, Authentication authentication, String destination) {
        if (command == StompCommand.SUBSCRIBE) {
            if (!hasSaleCreatePermission(authentication)) {
                throw new AccessDeniedException("This queue cannot be subscribed to.");
            }

            authorizeSubscription(destination);
            return;
        }

        if (!hasSaleCreatePermission(authentication)) {
            throw new AccessDeniedException("Sale creation permission is required to scan products.");
        }
    }

    private void authorizeSubscription(String destination) {
        Matcher matcher = SALE_SCAN_SUBSCRIPTION.matcher(destination);
        if (!matcher.matches()) {
            throw new AccessDeniedException("This queue cannot be subscribed to.");
        }

        UUID sessionId = UUID.fromString(matcher.group(1));
        if (!saleScanSessionService.isActive(sessionId)) {
            throw new AccessDeniedException("This sale scan session is no longer available.");
        }
    }

    private boolean hasSaleCreatePermission(Authentication authentication) {
        return authentication.getAuthorities().stream()
                .map(GrantedAuthority::getAuthority)
                .anyMatch(SALE_CREATE_PERMISSION::equals);
    }
}
