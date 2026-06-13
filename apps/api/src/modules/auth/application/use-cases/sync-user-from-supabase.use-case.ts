import { Inject, Injectable } from '@nestjs/common';

import { UseCase } from '../../../../shared/application/use-case.interface';
import { RegisterUserUseCase } from '../../../../modules/users/application/use-cases/register-user.use-case';
import { UserRole } from '../../../../modules/users/domain/value-objects/user-role.vo';
import { USER_REPOSITORY, UserRepository } from '../../../../modules/users/domain/repositories/user.repository';

export interface SyncUserFromSupabaseInput {
  id: string;
  email: string;
  role: UserRole;
  firstName: string;
  lastName: string;
}

@Injectable()
export class SyncUserFromSupabaseUseCase implements UseCase<SyncUserFromSupabaseInput, void> {
  constructor(
    private readonly registerUserUseCase: RegisterUserUseCase,
    @Inject(USER_REPOSITORY) private readonly users: UserRepository,
  ) {}

  async execute(input: SyncUserFromSupabaseInput): Promise<void> {
    const existing = await this.users.findById(input.id);

    if (existing) {
      existing.rename(input.firstName, input.lastName);
      await this.users.save(existing);
      return;
    }

    const sameEmail = await this.users.findByEmail(input.email);
    if (sameEmail) {
      await this.users.updateId(sameEmail.id, input.id);
      const migrated = await this.users.findById(input.id);
      if (migrated) {
        migrated.rename(input.firstName, input.lastName);
        await this.users.save(migrated);
      }
      return;
    }

    await this.registerUserUseCase.execute({
      supabaseUserId: input.id,
      email: input.email,
      role: input.role,
      firstName: input.firstName,
      lastName: input.lastName,
    });
  }
}
