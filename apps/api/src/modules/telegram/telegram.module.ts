import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TelegrafModule } from 'nestjs-telegraf';
import { TelegrafAdapter } from './infrastructure/telegraf.adapter';
import { TelegramUpdate } from './presentation/telegram.update';
import { LinkTelegramAccountUseCase } from './application/use-cases/link-telegram-account.use-case';
import { UsersModule } from '../users/users.module';

@Module({
  imports: [
    UsersModule,
    TelegrafModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => {
        const token = configService.get<string>('TELEGRAM_BOT_TOKEN');
        const domain = configService.get<string>('TELEGRAM_WEBHOOK_DOMAIN');
        const secret = configService.get<string>('TELEGRAM_WEBHOOK_SECRET');
        
        if (!token) {
          throw new Error('TELEGRAM_BOT_TOKEN is not defined');
        }

        return {
          token,
          launchOptions: domain
            ? {
                webhook: {
                  domain,
                  secretToken: secret,
                  hookPath: '/api/telegram/webhook',
                },
              }
            : undefined, // fallback to polling
        };
      },
    }),
  ],
  providers: [
    TelegrafAdapter,
    TelegramUpdate,
    LinkTelegramAccountUseCase,
  ],
  exports: [TelegrafAdapter],
})
export class TelegramModule {}
