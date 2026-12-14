package com.spring.backend.module.user.user.admin.service.impl;

import com.spring.backend.module.notification.repository.NotificationRepository;
import com.spring.backend.module.user.token.service.interfaces.RefreshTokenService;
import com.spring.backend.module.user.user.dto.response.UserResponse;
import com.spring.backend.module.user.user.entity.UserEntity;
import com.spring.backend.module.user.user.mapper.UserMapper;
import com.spring.backend.module.user.user.repository.UserRepository;
import org.junit.jupiter.api.Test;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.List;
import java.util.Set;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

class UserAdminServiceImplTest {

    @Test
    void returnsAllUsersAsResponses() {
        UserRepository userRepository = mock(UserRepository.class);
        UserMapper userMapper = mock(UserMapper.class);
        UserAdminServiceImpl userAdminService = new UserAdminServiceImpl(
                userRepository,
                mock(NotificationRepository.class),
                userMapper,
                mock(PasswordEncoder.class),
                mock(RefreshTokenService.class)
        );
        UserEntity user = UserEntity.builder()
                .name("Taylor User")
                .email("taylor@example.com")
                .password("encoded-password")
                .build();
        UserResponse response = UserResponse.builder()
                .id(1L)
                .name("Taylor User")
                .email("taylor@example.com")
                .roles(Set.of("USER"))
                .permissions(Set.of())
                .build();

        when(userRepository.findAll()).thenReturn(List.of(user));
        when(userMapper.toResponse(user)).thenReturn(response);

        assertEquals(List.of(response), userAdminService.getAllUsers());
        verify(userRepository).findAll();
        verify(userMapper).toResponse(user);
    }
}
