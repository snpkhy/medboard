import { Update, Ctx, Start, Help } from 'nestjs-telegraf';
import { Context } from 'telegraf';

import { LinkTelegramAccountUseCase } from '../application/use-cases/link-telegram-account.use-case';

@Update()
export class TelegramUpdate {
  constructor(private readonly linkAccountUseCase: LinkTelegramAccountUseCase) {}

  @Start()
  public async onStart(@Ctx() ctx: Context): Promise<void> {
    const message = ctx.message;
    const text = message && 'text' in message ? message.text : undefined;
    const payload = text?.split(' ')[1];
    const chatId = ctx.chat?.id.toString();
    const username = ctx.from?.username;

    if (!chatId) return;

    const response = await this.linkAccountUseCase.execute(chatId, username, payload);
    await ctx.reply(response);
  }

  @Help()
  public async onHelp(@Ctx() ctx: Context): Promise<void> {
    await ctx.reply(
      'This bot is used to send you notifications from MedBoard. To link your account, go to your Profile Settings on the website.',
    );
  }
}
