package com.spring.backend.module.notification.controller;

import com.spring.backend.module.notification.dto.response.NotificationResponse;
import com.spring.backend.module.notification.dto.response.NotificationWebSocketConfigResponse;
import com.spring.backend.module.notification.service.interfaces.NotificationService;
import jakarta.validation.constraints.Positive;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/v1/notifications")
@RequiredArgsConstructor
@Validated
public class NotificationController {

    private final NotificationService notificationService;

    @Value("${app.notification.websocket-url}")
    private String websocketUrl;

    @GetMapping("/websocket-config")
    public ResponseEntity<NotificationWebSocketConfigResponse> getWebSocketConfig() {
        return ResponseEntity.ok(new NotificationWebSocketConfigResponse(websocketUrl));
    }

    @GetMapping
    public ResponseEntity<List<NotificationResponse>> getMyNotifications() {
        return ResponseEntity.ok(notificationService.getMyNotifications());
    }

    @GetMapping("/unread-count")
    public ResponseEntity<Long> getMyUnreadNotificationCount() {
        return ResponseEntity.ok(notificationService.getMyUnreadNotificationCount());
    }

    @PatchMapping("/{id}/read")
    public ResponseEntity<Void> markNotificationAsRead(@PathVariable @Positive Long id) {
        notificationService.markNotificationAsRead(id);
        return ResponseEntity.noContent().build();
    }

    @PatchMapping("/read-all")
    public ResponseEntity<Void> markAllNotificationsAsRead() {
        notificationService.markAllNotificationsAsRead();
        return ResponseEntity.noContent().build();
    }
}
