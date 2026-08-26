import { Inject, Injectable } from '@nestjs/common';

import { UseCase } from '../../../../shared/application/use-case.interface';
import { USER_REPOSITORY, UserRepository } from '../../domain/repositories/user.repository';
import { AUTH_ADMIN_PORT, AuthAdminPort } from '../ports/auth-admin.port';

@Injectable()
export class DeleteAccountUseCase implements UseCase<string, boolean> {
  constructor(
    @Inject(AUTH_ADMIN_PORT) private readonly authAdmin: AuthAdminPort,
    @Inject(USER_REPOSITORY) private readonly users: UserRepository,
  ) {}

  async execute(userId: string): Promise<boolean> {
    // 1. Delete from Supabase Auth
    await this.authAdmin.deleteUser(userId);
    
    // 2. Delete from Prisma Database
    await this.users.delete(userId);
    
    return true;
  }
}
