package com.spring.backend.module.user.permission.service.impl;

import com.spring.backend.module.user.permission.dto.response.PermissionResponse;
import com.spring.backend.module.user.permission.mapper.PermissionMapper;
import com.spring.backend.module.user.permission.repository.PermissionRepository;
import com.spring.backend.module.user.permission.service.interfaces.PermissionService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Comparator;
import java.util.List;

@Service
@RequiredArgsConstructor
public class    ermissionServiceImpl implements PermissionService {

    private final PermissionRepository permissionRepository;
    private final PermissionMapper permissionMapper;

    @Override
    @Transactional(readOnly = true)
    public List<PermissionResponse> getAllPermissions() {
        return permissionRepository.findAll().stream()
                .map(PermissionEntity -> permissionMapper.toResponse(PermissionEntity))
                .sorted(Comparator.comparing(PermissionResponse::getName))
                .toList();
    }
}
