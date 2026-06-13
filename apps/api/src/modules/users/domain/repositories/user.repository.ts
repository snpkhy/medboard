import { User } from '../entities/user.entity';

export interface UserRepository {
  findById(id: string): Promise<User | null>;
  findByEmail(email: string): Promise<User | null>;
  save(user: User): Promise<void>;
  delete(id: string): Promise<void>;
  updateId(currentId: string, newId: string): Promise<void>;
}

export const USER_REPOSITORY = Symbol('UserRepository');
