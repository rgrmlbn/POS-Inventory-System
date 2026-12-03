package com.spring.backend.module.user.user.role.service.interfaces;

import com.spring.backend.module.user.user.role.dto.request.AssignRolesRequest;
import com.spring.backend.module.user.user.dto.response.UserResponse;

/**
 * Role assignment for user accounts.
 */
public interface UserRoleService {

    UserResponse assignRolesById(Long id, AssignRolesRequest request);
}