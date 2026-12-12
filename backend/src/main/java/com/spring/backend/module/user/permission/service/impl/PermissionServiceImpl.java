package com.spring.backend.module.user.permission.service.impl;

import com.spring.backend.module.exception.common.ResourceNotFoundException;
import com.spring.backend.module.security.util.CurrentUser;
import com.spring.backend.module.user.permission.dto.response.PermissionResponse;
import com.spring.backend.module.user.permission.entity.PermissionEntity;
import com.spring.backend.module.user.permission.mapper.PermissionMapper;
import com.spring.backend.module.user.permission.repository.PermissionRepository;
import com.spring.backend.module.user.permission.service.interfaces.PermissionService;
import com.spring.backend.module.user.role.entity.RoleEntity;
import com.spring.backend.module.user.user.entity.UserEntity;
import com.spring.backend.module.user.user.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Comparator;
import java.util.List;

@Service
@RequiredArgsConstructor
public class  PermissionServiceImpl implements PermissionService {

    private final PermissionRepository permissionRepository;
    private final PermissionMapper permissionMapper;
    private final UserRepository userRepository;


    @Override
    @Transactional(readOnly = true)
    public List<PermissionResponse> getAllPermissions() {
        return permissionRepository.findAll().stream()
                .map(PermissionEntity -> permissionMapper.toResponse(PermissionEntity))
                .sorted(Comparator.comparing(PermissionResponse::getName))
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public List<String> getMyPermissions() {
        UserEntity user = userRepository.findWithRolesById(CurrentUser.id())
                .orElseThrow(() -> new ResourceNotFoundException("User"));

        return user.getRoles().stream()
                .map(RoleEntity::getPermissions)
                .flatMap(permissions -> permissions.stream())
                .map(PermissionEntity::getName)
                .distinct()
                .sorted()
                .toList();
    }

    @Override
    public Page<PermissionResponse> getAllPermissionsByPermissionName(
            String permissionName,
            int page,
            int size) {

        Pageable pageable = Pageable.ofSize(size).withPage(page);

        Page<PermissionEntity> permissions;

        if(permissionName == null || permissionName.isBlank()) {
            permissions = permissionRepository.findAll(pageable);
        } else {
            permissions = permissionRepository
                    .findAllByNameContainingIgnoreCase(
                            permissionName.trim(),
                            pageable);
        }

        return permissions.map(PermissionEntity -> permissionMapper.toResponse(PermissionEntity));
    }
}
