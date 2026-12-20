package com.spring.backend.module.notification.repository;

import com.spring.backend.module.notification.entity.NotificationEntity;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.Instant;
import java.util.List;
import java.util.Optional;

public interface NotificationRepository extends JpaRepository<NotificationEntity, Long> {

    // Page<NotificationEntity> findAllByUser_IdOrderByCreatedAtDesc(Long userId, Pageable pageable);

    List<NotificationEntity> findAllByUser_IdOrderByCreatedAtDesc(Long userId);

    long countByUser_IdAndReadAtIsNull(Long userId);

    Optional<NotificationEntity> findByIdAndUser_Id(Long id, Long userId);

    void deleteAllByUser_Id(Long userId);

    @Modifying
    @Query("UPDATE NotificationEntity notification " +
            "SET notification.readAt = :readAt, notification.updatedAt = :readAt " +
            "WHERE notification.user.id = :userId AND notification.readAt IS NULL")
    int markAllAsReadByUserId(@Param("userId") Long userId, @Param("readAt") Instant readAt);
}
