import {
  BadRequestException,
  Inject,
  Injectable,
  PayloadTooLargeException,
  NotFoundException,
} from '@nestjs/common';

import { USER_REPOSITORY, UserRepository } from '../../domain/repositories/user.repository';
import { UpdateAvatarInput } from '../../presentation/graphql/update-avatar.input';
import { AVATAR_STORAGE, AvatarStorage } from '../ports/avatar-storage';

const MAX_AVATAR_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

@Injectable()
export class UpdateAvatarUseCase {
  constructor(
    @Inject(USER_REPOSITORY) private readonly userRepository: UserRepository,
    @Inject(AVATAR_STORAGE) private readonly storage: AvatarStorage,
  ) {}

  async execute(userId: string, input: UpdateAvatarInput): Promise<void> {
    const user = await this.userRepository.findById(userId);
    if (!user) {
      throw new NotFoundException('User not found');
    }

    if (!input.base64Image) {
      throw new BadRequestException('Avatar image is required');
    }
    const allowedMimeTypes: Record<string, string> = {
      'image/jpeg': 'jpg',
      'image/png': 'png',
      'image/webp': 'webp',
    };

    const extension = allowedMimeTypes[input.mimeType];
    if (!extension) {
      throw new BadRequestException('Only JPEG, PNG and WebP images are allowed');
    }

    const buffer = Buffer.from(input.base64Image, 'base64');
    if (buffer.length > MAX_AVATAR_SIZE_BYTES) {
      throw new PayloadTooLargeException('Avatar image exceeds the 5MB size limit');
    }

    // Use a path with user id to overwrite old avatars
    // e.g. avatars/user-1234.png
    const path = `${userId}.${extension}`;

    const publicUrl = await this.storage.uploadPublic(path, buffer, input.mimeType);

    user.updateAvatarUrl(publicUrl);
    await this.userRepository.save(user);
  }
}
