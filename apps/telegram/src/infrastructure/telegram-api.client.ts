import { HttpService } from '@nestjs/axios';
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { firstValueFrom } from 'rxjs';
import Bottleneck from 'bottleneck';
import { truncateTelegramMessage } from './telegram-text';

@Injectable()
export class TelegramApiClient {
  private readonly limiter = new Bottleneck({
    minTime: 50,
    maxConcurrent: 10,
  });

  constructor(
    private readonly http: HttpService,
    private readonly config: ConfigService,
  ) {}

  async sendMessage(text: string): Promise<void> {
    const token = this.config.getOrThrow<string>('TELEGRAM_BOT_TOKEN');
    const chatId = this.config.getOrThrow<string>('TELEGRAM_CHAT_ID');
    const safeText = truncateTelegramMessage(text);
    const url = `https://api.telegram.org/bot${token}/sendMessage`;
    
    await this.limiter.schedule(() => 
      firstValueFrom(
        this.http.post(
          url,
          { chat_id: chatId, text: safeText },
          {
            timeout: 15000,
            maxRedirects: 0,
            validateStatus: (status) => status >= 200 && status < 300,
          },
        ),
      )
    );
  }
}
