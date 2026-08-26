import { Injectable, Logger } from '@nestjs/common';

import { RedisService } from '../../../../shared/infrastructure/cache/redis.service';
import { PrismaService } from '../../../../shared/infrastructure/persistence/prisma.service';

@Injectable()
export class LinkTelegramAccountUseCase {
  private readonly logger = new Logger(LinkTelegramAccountUseCase.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly redis: RedisService,
  ) {}

  public async execute(
    chatId: string,
    username: string | undefined,
    token: string | undefined,
  ): Promise<string> {
    if (!token) {
      return 'To link your account, please go to your Profile Settings on MedBoard and click "Link Telegram".';
    }

    try {
      // Look up the token in Redis
      const userId = await this.redis.client.get(`telegram_link:${token}`);
      if (!userId) {
        return 'This link is invalid or has expired. Please generate a new one from your Profile Settings.';
      }

      // Check if this chat ID is already linked to another user
      const existingUser = await this.prisma.user.findUnique({
        where: { telegramChatId: chatId },
      });

      if (existingUser && existingUser.id !== userId) {
        // Optionally unlink from previous user, or reject. Let's reject for safety.
        return '❌ This Telegram account is already linked to another MedBoard profile. Please unlink it first.';
      }

      // Update the user
      await this.prisma.user.update({
        where: { id: userId },
        data: {
          telegramChatId: chatId,
          telegramUsername: username,
        },
      });

      // Remove token so it can't be reused
      await this.redis.client.del(`telegram_link:${token}`);

      return '✅ Your Telegram account has been successfully linked to MedBoard! You will now receive notifications here.';
    } catch (error) {
      this.logger.error(`Failed to link telegram account for token ${token}`, error);
      return '❌ An error occurred while linking your account. Please try again later.';
    }
  }
}
