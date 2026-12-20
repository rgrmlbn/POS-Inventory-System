package com.spring.backend.module.notification.service.interfaces;

import com.spring.backend.module.notification.dto.response.NotificationResponse;
import org.springframework.data.domain.Page;

import java.util.List;

/** Sends real-time notifications to connected users. */
public interface NotificationService {

//    Page<NotificationResponse> getMyNotifications(int page, int size);

    List<NotificationResponse> getMyNotifications();

    Long getMyUnreadNotificationCount();

    void markNotificationAsRead(Long notificationId);

    void markAllNotificationsAsRead();

    /**
     * Stores a notification for one user and schedules a WebSocket push after commit.
     */
    void sendToUser(Long userId, String type, String title, String message);

    /** Stores and sends a notification to every user with the given permission. */
    void sendToUsersWithPermission(String permissionName, String type, String title, String message);
}
