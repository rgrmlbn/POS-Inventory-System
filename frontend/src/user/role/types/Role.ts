export interface Role {
  id: number;
  name: string;
  description: string | null;
}
export interface RolePage {
  content: Role[]
  totalPages: number;
}

export interface RoleDetailed extends Role {
  permissions: string[];
}

export interface RoleFormValues {
  name: string;
  description: string;
}

export interface RoleCreateRequest {
  name: string;
  description: string;
}

export type RoleUpdateRequest = Partial<RoleCreateRequest>;

export interface RolePermissionsFormValues {
  permissions: string[];
}

export interface RolePermissionsRequest {
  permissions: string[];
}
