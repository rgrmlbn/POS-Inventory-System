package com.spring.backend.module.user.role.service.interfaces;

import com.spring.backend.module.user.role.dto.request.CreateRoleRequest;
import com.spring.backend.module.user.role.dto.request.SetRolePermissionsRequest;
import com.spring.backend.module.user.role.dto.request.UpdateRoleRequest;
import com.spring.backend.module.user.role.dto.response.RoleDetailedResponse;
import com.spring.backend.module.user.role.dto.response.RoleResponse;
import org.springframework.data.domain.Page;

import java.util.List;

public interface RoleService {
    List<RoleResponse> getAllRoles();

    Page<RoleResponse> getAllRolesByRoleName(String RoleName, int page, int size);
    RoleDetailedResponse getRoleById(Long id);
    RoleResponse createRole(CreateRoleRequest request);
    RoleResponse updateRole(Long id, UpdateRoleRequest request);
    RoleDetailedResponse setPermissions(Long id, SetRolePermissionsRequest request);
    void deleteRole(Long id);
}
