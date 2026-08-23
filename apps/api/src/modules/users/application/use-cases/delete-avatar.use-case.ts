import { Inject, Injectable, NotFoundException } from '@nestjs/common';

import { USER_REPOSITORY, UserRepository } from '../../domain/repositories/user.repository';
import { AVATAR_STORAGE, AvatarStorage } from '../ports/avatar-storage';

@Injectable()
export class DeleteAvatarUseCase {
  constructor(
    @Inject(USER_REPOSITORY) private readonly userRepository: UserRepository,
    @Inject(AVATAR_STORAGE) private readonly storage: AvatarStorage,
  ) {}

  async execute(userId: string): Promise<void> {
    const user = await this.userRepository.findById(userId);
    if (!user) {
      throw new NotFoundException('User not found');
    }

    if (user.avatarUrl) {
      try {
        const filenames = [userId, `${userId}.jpg`, `${userId}.png`, `${userId}.webp`];
        for (const filename of filenames) {
          // Ignore errors for non-existent files
          await this.storage.remove(filename).catch(() => undefined);
        }
      } catch (err) {
        console.error('Failed to remove avatar from storage:', err);
      }

      user.updateAvatarUrl(null);
      await this.userRepository.save(user);
    }
  }
}
