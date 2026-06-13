import { RegisterUserUseCase } from '../../../../modules/users/application/use-cases/register-user.use-case';
import { User } from '../../../../modules/users/domain/entities/user.entity';
import { UserRepository } from '../../../../modules/users/domain/repositories/user.repository';
import { Email } from '../../../../modules/users/domain/value-objects/email.vo';
import { UserRole } from '../../../../modules/users/domain/value-objects/user-role.vo';

import { SyncUserFromSupabaseUseCase } from './sync-user-from-supabase.use-case';

function makeUser(id: string, email = 'u@example.com'): User {
  return User.restore(id, {
    email: Email.create(email),
    role: UserRole.Doctor,
    firstName: 'Old',
    lastName: 'Name',
    createdAt: new Date(),
    updatedAt: new Date(),
  });
}

describe('SyncUserFromSupabaseUseCase', () => {
  let register: jest.Mocked<Pick<RegisterUserUseCase, 'execute'>>;
  let users: jest.Mocked<UserRepository>;
  let useCase: SyncUserFromSupabaseUseCase;

  beforeEach(() => {
    register = { execute: jest.fn().mockResolvedValue(undefined) };
    users = {
      findById: jest.fn(),
      findByEmail: jest.fn(),
      save: jest.fn().mockResolvedValue(undefined),
      delete: jest.fn(),
      updateId: jest.fn().mockResolvedValue(undefined),
    };
    useCase = new SyncUserFromSupabaseUseCase(register as unknown as RegisterUserUseCase, users);
  });

  const input = {
    id: 'sup-1',
    email: 'u@example.com',
    role: UserRole.Doctor,
    firstName: 'New',
    lastName: 'Name',
  };

  it('renames and saves an existing user found by id', async () => {
    const existing = makeUser('sup-1');
    users.findById.mockResolvedValue(existing);

    await useCase.execute(input);

    expect(existing.firstName).toBe('New');
    expect(users.save).toHaveBeenCalledWith(existing);
    expect(register.execute).not.toHaveBeenCalled();
  });

  it('migrates a user matched by email, then renames the migrated record', async () => {
    users.findById.mockResolvedValueOnce(null); // not found by id
    const sameEmail = makeUser('old-id');
    users.findByEmail.mockResolvedValue(sameEmail);
    const migrated = makeUser('sup-1');
    users.findById.mockResolvedValueOnce(migrated); // re-read after migration

    await useCase.execute(input);

    expect(users.updateId).toHaveBeenCalledWith('old-id', 'sup-1');
    expect(migrated.firstName).toBe('New');
    expect(users.save).toHaveBeenCalledWith(migrated);
    expect(register.execute).not.toHaveBeenCalled();
  });

  it('registers a brand new user when neither id nor email match', async () => {
    users.findById.mockResolvedValue(null);
    users.findByEmail.mockResolvedValue(null);

    await useCase.execute(input);

    expect(register.execute).toHaveBeenCalledWith({
      supabaseUserId: 'sup-1',
      email: 'u@example.com',
      role: UserRole.Doctor,
      firstName: 'New',
      lastName: 'Name',
    });
  });
});
