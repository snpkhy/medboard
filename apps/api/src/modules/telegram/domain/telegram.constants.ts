// Domain tokens and interfaces
export const TELEGRAM_BOT_TOKEN = Symbol('TELEGRAM_BOT_TOKEN');

export interface ITelegramAdapter {
  sendMessage(chatId: string, text: string): Promise<void>;
}
