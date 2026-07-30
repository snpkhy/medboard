import { Inject, Injectable } from '@nestjs/common';

import { RegisterUserUseCase } from '../../../../modules/users/application/use-cases/register-user.use-case';
import {
  USER_REPOSITORY,
  UserRepository,
} from '../../../../modules/users/domain/repositories/user.repository';
import { UserRole } from '../../../../modules/users/domain/value-objects/user-role.vo';
import { UseCase } from '../../../../shared/application/use-case.interface';

export interface SyncUserFromSupabaseInput {
  id: string;
  email: string;
  role: UserRole;
  firstName: string;
  lastName: string;
}

/**
 * Roles a user is allowed to claim for themselves during sign-up.
 *
 * The incoming role originates from Supabase `user_metadata`, which the client
 * can write itself via `auth.updateUser()`. ADMIN must therefore never be
 * reachable through this path — it has to be granted deliberately, out of band.
 * Anything else is treated as a doctor, matching the previous default.
 */
const SELF_ASSIGNABLE_ROLES: readonly UserRole[] = [UserRole.Doctor, UserRole.Employer];

export function toSelfAssignableRole(role: unknown): UserRole {
  return SELF_ASSIGNABLE_ROLES.includes(role as UserRole) ? (role as UserRole) : UserRole.Doctor;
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

    // Clamped here rather than at each caller: both the auth guard's
    // first-request fallback and the Supabase webhook reach persistence through
    // this use-case, so one choke point cannot drift out of sync.
    await this.registerUserUseCase.execute({
      supabaseUserId: input.id,
      email: input.email,
      role: toSelfAssignableRole(input.role),
      firstName: input.firstName,
      lastName: input.lastName,
    });
  }
}
