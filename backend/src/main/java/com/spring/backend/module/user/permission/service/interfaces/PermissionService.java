package com.spring.backend.module.user.permission.service.interfaces;

import com.spring.backend.module.user.permission.dto.response.PermissionResponse;
import org.springframework.data.domain.Page;

import java.util.List;

public interface PermissionService {
    List<PermissionResponse> getAllPermissions();

    List<String> getMyPermissions();

    Page<PermissionResponse> getAllPermissionsByPermissionName(String permissionName, int page, int size);
}
