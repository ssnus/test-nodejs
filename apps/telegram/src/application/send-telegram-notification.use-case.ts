import { Injectable } from '@nestjs/common';
import { TelegramApiClient } from '../infrastructure/telegram-api.client';

export interface SendTelegramNotificationCommand {
  messageId: string;
  text: string;
}

@Injectable()
export class SendTelegramNotificationUseCase {
  constructor(private readonly telegram: TelegramApiClient) {}

  async execute(
    command: SendTelegramNotificationCommand,
  ): Promise<{ ok: true }> {
    await this.telegram.sendMessage(command.text);
    return { ok: true };
  }
}
