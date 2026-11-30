package com.spring.backend.module.user.permission.service.interfaces;

import com.spring.backend.module.user.permission.dto.response.PermissionResponse;

import java.util.List;

public interface PermissionService {
    List<PermissionResponse> getAllPermissions();
}
