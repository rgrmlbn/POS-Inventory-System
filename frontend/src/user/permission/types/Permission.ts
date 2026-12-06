export interface Permission {
  id: number;
  name: string;
}

export interface PermissionPage {
  content: Permission[];
  totalPages: number;
}
