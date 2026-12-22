package com.spring.backend.module.notification.service.interfaces;

import com.spring.backend.module.notification.dto.response.NotificationResponse;
import org.springframework.data.domain.Page;

import java.util.List;

/** Stores and manages in-app notifications. */
public interface NotificationService {

//    Page<NotificationResponse> getMyNotifications(int page, int size);

    List<NotificationResponse> getMyNotifications();

    Long getMyUnreadNotificationCount();

    void markNotificationAsRead(Long notificationId);

    void markAllNotificationsAsRead();

    /** Stores a notification for one user. */
    void sendToUser(Long userId, String type, String title, String message);

    /** Stores a notification for every user with the given permission. */
    void sendToUsersWithPermission(String permissionName, String type, String title, String message);
}
