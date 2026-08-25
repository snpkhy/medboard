import { type ITelegramAdapter } from '../domain/telegram.constants';

export class TelegrafAdapter implements ITelegramAdapter {
  public async sendMessage(chatId: string, text: string): Promise<void> {
    if (!chatId || !text) {
      throw new Error('chatId and text are required');
    }
  }
}
