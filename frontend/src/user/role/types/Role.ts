export interface Role {
  id: number;
  name: string;
  description: string | null;
  permissions: string[];
}

export interface RoleCreateRequest {
  name: string;
  description: string;
}

export interface RoleUpdateRequest {
  name: string;
  description: string;
}

export interface RolePermissionsRequest {
  permissions: string[];
}
