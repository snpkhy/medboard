import { User } from '../entities/user.entity';

/**
 * Repository contract — defined in the Domain layer (Dependency Inversion).
 * Infrastructure provides the concrete Prisma-backed implementation.
 */
export interface UserRepository {
  findById(id: string): Promise<User | null>;
  findByEmail(email: string): Promise<User | null>;
  save(user: User): Promise<void>;
  delete(id: string): Promise<void>;
  /**
   * Re-points a user to a new auth-provider id (e.g. the account was deleted
   * and re-created in Supabase under the same email). FKs cascade on update.
   */
  updateId(currentId: string, newId: string): Promise<void>;
}

export const USER_REPOSITORY = Symbol('UserRepository');
