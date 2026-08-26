import { User } from '../../domain/entities/user.entity';
import { Email } from '../../domain/value-objects/email.vo';
import { UserRole } from '../../domain/value-objects/user-role.vo';

import { UserMapper } from './user.mapper';

function row(overrides: Record<string, unknown> = {}): any {
  return {
    id: 'user-1',
    email: 'doc@example.com',
    role: 'DOCTOR',
    firstName: 'Jane',
    lastName: 'Doe',
    createdAt: new Date('2020-01-01'),
    updatedAt: new Date('2020-06-01'),
    ...overrides,
  };
}

describe('UserMapper', () => {
  describe('toDomain', () => {
    it('restores a User with an Email value object and role', () => {
      const user = UserMapper.toDomain(row());
      expect(user.id).toBe('user-1');
      expect(user.email.value).toBe('doc@example.com');
      expect(user.role).toBe(UserRole.Doctor);
      expect(user.firstName).toBe('Jane');
      expect(user.lastName).toBe('Doe');
    });
  });

  describe('toPersistence', () => {
    it('flattens a domain User into a persistence row (no timestamps)', () => {
      const user = User.restore('user-1', {
        email: Email.create('emp@example.com'),
        role: UserRole.Employer,
        firstName: 'Emma',
        lastName: 'Ployer',
        avatarUrl: null,
        telegramChatId: null,
        telegramUsername: null,
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      const persisted = UserMapper.toPersistence(user);

      expect(persisted).toEqual({
        id: 'user-1',
        email: 'emp@example.com',
        role: 'EMPLOYER',
        firstName: 'Emma',
        lastName: 'Ployer',
        avatarUrl: null,
        telegramChatId: null,
        telegramUsername: null,
      });
    });
  });

  it('round-trips role and email through both directions', () => {
    const domain = UserMapper.toDomain(row({ role: 'ADMIN' }));
    const persisted = UserMapper.toPersistence(domain);
    expect(persisted.role).toBe('ADMIN');
    expect(persisted.email).toBe('doc@example.com');
  });
});
