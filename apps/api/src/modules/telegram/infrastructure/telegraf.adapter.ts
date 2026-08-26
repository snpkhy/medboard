import { Injectable } from '@nestjs/common';
import { InjectBot } from 'nestjs-telegraf';
import { Telegraf } from 'telegraf';

import { type ITelegramAdapter } from '../domain/telegram.constants';

@Injectable()
export class TelegrafAdapter implements ITelegramAdapter {
  constructor(@InjectBot() private readonly bot: Telegraf) {}

  public async sendMessage(chatId: string, text: string): Promise<void> {
    if (!chatId || !text) {
      throw new Error('chatId and text are required');
    }
    await this.bot.telegram.sendMessage(chatId, text, { parse_mode: 'HTML' });
  }
}
