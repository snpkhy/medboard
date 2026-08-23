import { Inject, Injectable } from '@nestjs/common';
import { PrismaService } from '../../../../shared/infrastructure/persistence/prisma.service';
import { UserType } from '../../presentation/graphql/user.type';
import { AVATAR_STORAGE, AvatarStorage } from '../ports/avatar-storage';

@Injectable()
export class DeleteAvatarUseCase {
  constructor(
    private readonly prisma: PrismaService,
    @Inject(AVATAR_STORAGE) private readonly storage: AvatarStorage,
  ) {}

  async execute(userId: string): Promise<UserType> {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (user?.avatarUrl) {
      try {
        const urlObj = new URL(user.avatarUrl);
        const filename = urlObj.pathname.split('/').pop();
        if (filename) {
          await this.storage.remove(filename);
        }
      } catch (err) {
        console.error('Failed to remove avatar from storage:', err);
      }

      const updatedUser = await this.prisma.user.update({
        where: { id: userId },
        data: { avatarUrl: null },
        include: {
          doctorProfile: true,
          employerProfile: true,
        },
      });
      return updatedUser as unknown as UserType;
    }
    
    return user as unknown as UserType;
  }
}
