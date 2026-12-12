package com.spring.backend.module.user.permission.controller;

import com.spring.backend.module.user.permission.dto.response.PermissionResponse;
import com.spring.backend.module.user.permission.service.interfaces.PermissionService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

/**
 * REST controller for retrieving available permissions.
 *
 * <p>Provides endpoints for listing permissions that administrators
 * can assign to roles when configuring role-based access control (RBAC).
 */
@RestController
@RequestMapping("/api/v1/permissions")
@RequiredArgsConstructor
public class PermissionController {

    private final PermissionService permissionService;

    /**
     * Retrieves all available permissions, sorted alphabetically by name.
     *
     * <p>Requires the ROLE_READ authority to access this endpoint.
     * Each permission is converted into a {@link PermissionResponse}
     * containing its ID and name.
     *
     * @return a {@link ResponseEntity} containing the list of permissions
     */
    @GetMapping
    @PreAuthorize("hasAuthority('PERMISSION_READ')")
    public ResponseEntity<List<PermissionResponse>> getAllPermissions() {
        return ResponseEntity.ok(permissionService.getAllPermissions());
    }

    /**
     * Retrieves the permissions assigned to the authenticated user through their roles.
     *
     * @return 200 with the current user's permissions
     */
    @GetMapping("/me")
    @PreAuthorize("hasAuthority('PERMISSION_READ')")
    public ResponseEntity<List<String>> getMyPermissions() {
        return ResponseEntity.ok(permissionService.getMyPermissions());
    }

    @GetMapping("/permissionName")
    @PreAuthorize("hasAuthority('PERMISSION_READ')")
    public ResponseEntity<Page<PermissionResponse>> getAllPermissionsByPermissionName(
            @RequestParam(required = false) String permissionName,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {

        return ResponseEntity.ok(permissionService.getAllPermissionsByPermissionName(permissionName, page, size));
    }
}
