import { HttpService } from '@nestjs/axios';
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { firstValueFrom } from 'rxjs';
import type { NotificationDispatcher } from '../../application/ports/notification-dispatcher.port';
import type { NotificationEventEnvelope } from '../../domain/notification-event.envelope';

@Injectable()
export class TelegramNotificationDispatcher implements NotificationDispatcher {
  constructor(
    private readonly http: HttpService,
    private readonly config: ConfigService,
  ) {}

  async dispatch(envelope: NotificationEventEnvelope): Promise<void> {
    const base = this.config.getOrThrow<string>('TELEGRAM_SERVICE_BASE_URL').replace(/\/$/, '');
    const token = this.config.getOrThrow<string>('INTERNAL_SERVICE_TOKEN');
    const text = JSON.stringify(
      {
        eventType: envelope.eventType,
        payload: envelope.payload,
        occurredAt: envelope.occurredAt,
      },
      null,
      0,
    );
    await firstValueFrom(
      this.http.post(
        `${base}/v1/notifications`,
        { messageId: envelope.messageId, text },
        {
          headers: { 'x-internal-token': token },
          timeout: 15000,
          maxRedirects: 0,
          validateStatus: (s) => s >= 200 && s < 300,
        },
      ),
    );
  }
}
