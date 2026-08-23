import { BadRequestException, Inject, Injectable, PayloadTooLargeException } from '@nestjs/common';

import { PrismaService } from '../../../../shared/infrastructure/persistence/prisma.service';
import { UpdateAvatarInput } from '../../presentation/graphql/update-avatar.input';
import { UserType } from '../../presentation/graphql/user.type';
import { AVATAR_STORAGE, AvatarStorage } from '../ports/avatar-storage';

const MAX_AVATAR_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

@Injectable()
export class UpdateAvatarUseCase {
  constructor(
    private readonly prisma: PrismaService,
    @Inject(AVATAR_STORAGE) private readonly storage: AvatarStorage,
  ) {}

  async execute(userId: string, input: UpdateAvatarInput): Promise<UserType> {
    if (!input.base64Image) {
      throw new BadRequestException('Avatar image is required');
    }
    if (!input.mimeType.startsWith('image/')) {
      throw new BadRequestException('Only image files are allowed');
    }

    const buffer = Buffer.from(input.base64Image, 'base64');
    if (buffer.length > MAX_AVATAR_SIZE_BYTES) {
      throw new PayloadTooLargeException('Avatar image exceeds the 5MB size limit');
    }

    // Use a path with user id to overwrite old avatars
    // e.g. avatars/user-1234.png
    const extension = input.mimeType.split('/')[1] || 'png';
    const path = `${userId}.${extension}`;

    const publicUrl = await this.storage.uploadPublic(path, buffer, input.mimeType);
    const publicUrlWithCacheBuster = `${publicUrl}?v=${Date.now()}`;

    const user = await this.prisma.user.update({
      where: { id: userId },
      data: { avatarUrl: publicUrlWithCacheBuster },
      include: {
        doctorProfile: true,
        employerProfile: true,
      },
    });

    return user as unknown as UserType;
  }
}
