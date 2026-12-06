package com.spring.backend.module.user.role.dto.response;

import lombok.Builder;
import lombok.Getter;

import java.util.Set;

@Builder
@Getter
public class RoleDetailedResponse {
    private Long id;
    private String name;
    private String description;
    private Set<String> permissions;
}
