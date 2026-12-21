package com.spring.backend.module.security.interceptor;

import org.springframework.messaging.simp.stomp.StompCommand;
import org.springframework.security.core.Authentication;

/** Handles destination authorization owned by an application feature. */
public interface StompDestinationAuthorizationHandler {

    boolean supports(StompCommand command, String destination);

    void authorize(StompCommand command, Authentication authentication, String destination);
}
