import { ConflictException } from '@nestjs/common';

import { User } from '../../domain/entities/user.entity';
import { UserRepository } from '../../domain/repositories/user.repository';
import { Email } from '../../domain/value-objects/email.vo';
import { UserRole } from '../../domain/value-objects/user-role.vo';

import { RegisterUserUseCase } from './register-user.use-case';

describe('RegisterUserUseCase', () => {
  let users: jest.Mocked<UserRepository>;
  let useCase: RegisterUserUseCase;

  beforeEach(() => {
    users = {
      findById: jest.fn(),
      findByEmail: jest.fn(),
      save: jest.fn().mockResolvedValue(undefined),
      delete: jest.fn(),
      updateId: jest.fn(),
    };
    useCase = new RegisterUserUseCase(users);
  });

  const input = {
    supabaseUserId: 'sup-1',
    email: 'New.User@Example.com',
    role: UserRole.Doctor,
    firstName: 'Jane',
    lastName: 'Doe',
  };

  it('registers a new user and returns the normalized output', async () => {
    users.findByEmail.mockResolvedValue(null);

    const result = await useCase.execute(input);

    expect(users.findByEmail).toHaveBeenCalledWith('new.user@example.com');
    expect(users.save).toHaveBeenCalledTimes(1);
    const saved = users.save.mock.calls[0][0] as User;
    expect(saved.id).toBe('sup-1');
    expect(result).toEqual({ id: 'sup-1', email: 'new.user@example.com', role: UserRole.Doctor });
  });

  it('throws Conflict when the email is already in use', async () => {
    users.findByEmail.mockResolvedValue(
      User.register({
        id: 'existing',
        email: Email.create('new.user@example.com'),
        role: UserRole.Doctor,
        firstName: 'X',
        lastName: 'Y',
      }),
    );

    await expect(useCase.execute(input)).rejects.toBeInstanceOf(ConflictException);
    expect(users.save).not.toHaveBeenCalled();
  });
});
