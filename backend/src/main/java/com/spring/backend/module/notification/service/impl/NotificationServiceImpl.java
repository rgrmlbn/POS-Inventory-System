package com.spring.backend.module.notification.service.impl;

import com.spring.backend.module.exception.common.ResourceNotFoundException;
import com.spring.backend.module.notification.dto.response.NotificationResponse;
import com.spring.backend.module.notification.entity.NotificationEntity;
import com.spring.backend.module.notification.event.NotificationCreatedEvent;
import com.spring.backend.module.notification.mapper.NotificationMapper;
import com.spring.backend.module.notification.repository.NotificationRepository;
import com.spring.backend.module.notification.service.interfaces.NotificationService;
import com.spring.backend.module.security.util.CurrentUser;
import com.spring.backend.module.user.user.entity.UserEntity;
import com.spring.backend.module.user.user.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;

@Service
@RequiredArgsConstructor
public class NotificationServiceImpl implements NotificationService {

    private final NotificationRepository notificationRepository;
    private final UserRepository userRepository;
    private final NotificationMapper notificationMapper;
    private final ApplicationEventPublisher applicationEventPublisher;

    @Override
    @Transactional(readOnly = true)
    public List<NotificationResponse> getMyNotifications() {

        return notificationRepository
                .findAllByUser_IdOrderByCreatedAtDesc(CurrentUser.id())
                .stream()
                .map(NotificationEntity -> notificationMapper.toResponse(NotificationEntity))
                .toList();

    }

    @Override
    @Transactional(readOnly = true)
    public Long getMyUnreadNotificationCount() {
        return notificationRepository.countByUser_IdAndReadAtIsNull(CurrentUser.id());
    }

    @Override
    @Transactional
    public void markNotificationAsRead(Long notificationId) {
        NotificationEntity notification = notificationRepository
                .findByIdAndUser_Id(notificationId, CurrentUser.id())
                .orElseThrow(() -> new ResourceNotFoundException("Notification"));

        if (notification.getReadAt() == null) {
            notification.setReadAt(Instant.now());
            notificationRepository.save(notification);
        }
    }

    @Override
    @Transactional
    public void markAllNotificationsAsRead() {
        notificationRepository.markAllAsReadByUserId(CurrentUser.id(), Instant.now());
    }

    @Override
    @Transactional
    public void sendToUser(Long userId, String type, String title, String message) {
        if (userId == null || userId <= 0) {
            throw new IllegalArgumentException("Notification user id must be greater than zero.");
        }
        validateNotification(type, title, message);

        UserEntity user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User"));
        saveNotification(user, type, title, message);
    }

    @Override
    @Transactional
    public void sendToUsersWithPermission(String permissionName, String type, String title, String message) {
        if (permissionName == null || permissionName.isBlank()) {
            throw new IllegalArgumentException("Notification recipient permission is required.");
        }
        validateNotification(type, title, message);

        List<UserEntity> users = userRepository.findAllByPermissionName(permissionName);
        for (UserEntity user : users) {
            saveNotification(user, type, title, message);
        }
    }

    private void saveNotification(UserEntity user, String type, String title, String message) {

        NotificationEntity notification = NotificationEntity.builder()
                .user(user)
                .type(type)
                .title(title)
                .message(message)
                .build();

        NotificationEntity savedNotification = notificationRepository.save(notification);

        applicationEventPublisher.publishEvent(NotificationCreatedEvent.builder()
                .recipientUserId(user.getId())
                .notification(notificationMapper.toResponse(savedNotification))
                .build()
        );
    }

    private void validateNotification(String type, String title, String message) {
        if (type == null || type.isBlank() || title == null || title.isBlank()
                || message == null || message.isBlank()) {
            throw new IllegalArgumentException("Notification type, title and message are required.");
        }
    }
}
