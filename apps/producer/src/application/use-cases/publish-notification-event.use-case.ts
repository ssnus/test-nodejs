import { Inject, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { NotificationEventEnvelope } from '../../domain/notification-event.envelope';
import { EVENT_PUBLISHER, type EventPublisher } from '../ports/event-publisher.port';

export interface PublishNotificationCommand {
  messageId: string;
  eventType: string;
  payload: Record<string, unknown>;
}

@Injectable()
export class PublishNotificationEventUseCase {
  constructor(
    @Inject(EVENT_PUBLISHER) private readonly publisher: EventPublisher,
    private readonly config: ConfigService,
  ) {}

  async execute(command: PublishNotificationCommand): Promise<{ messageId: string; published: true }> {
    const envelope: NotificationEventEnvelope = {
      messageId: command.messageId,
      eventType: command.eventType,
      payload: command.payload,
      occurredAt: new Date().toISOString(),
    };
    const pattern = this.config.getOrThrow<string>('RMQ_NOTIFICATION_PATTERN');
    await this.publisher.publish(pattern, envelope);
    return { messageId: command.messageId, published: true };
  }
}
