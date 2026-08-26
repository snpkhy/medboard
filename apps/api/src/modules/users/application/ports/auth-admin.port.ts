export interface AuthAdminPort {
  deleteUser(userId: string): Promise<void>;
}

export const AUTH_ADMIN_PORT = Symbol('AuthAdminPort');
