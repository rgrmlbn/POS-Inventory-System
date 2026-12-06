export interface User {
  id: number;
  name: string;
  email: string;
  roles: string[];
  permissions: string[];
}

export interface UserPage {
  content: User[];
  totalPages: number;
}

export interface UserFormValues {
  name: string;
  email: string;
}

export interface UserUpdateRequest {
  name: string;
  email: string;
}