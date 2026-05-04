import { Inject, Injectable, Logger } from '@nestjs/common';
import { RmqContext } from '@nestjs/microservices';
import type { Channel, Message } from 'amqplib';
import { plainToInstance } from 'class-transformer';
import { IsObject, IsString, IsUUID, validateSync } from 'class-validator';
import type { IdempotencyStore } from './ports/idempotency.store';
import { IDEMPOTENCY_STORE } from './ports/idempotency.store';
import type { NotificationDispatcher } from './ports/notification-dispatcher.port';
import { NOTIFICATION_DISPATCHER } from './ports/notification-dispatcher.port';
import type { NotificationEventEnvelope } from '../domain/notification-event.envelope';

class EnvelopeDto implements NotificationEventEnvelope {
  @IsUUID('4')
  messageId!: string;

  @IsString()
  eventType!: string;

  @IsObject()
  payload!: Record<string, unknown>;

  @IsString()
  occurredAt!: string;
}

@Injectable()
export class ProcessNotificationMessageHandler {
  private readonly logger = new Logger(ProcessNotificationMessageHandler.name);

  constructor(
    @Inject(IDEMPOTENCY_STORE) private readonly idempotency: IdempotencyStore,
    @Inject(NOTIFICATION_DISPATCHER) private readonly dispatcher: NotificationDispatcher,
  ) {}

  async handle(raw: unknown, context: RmqContext): Promise<void> {
    const channel = context.getChannelRef() as Channel;
    const msg = context.getMessage() as Message;
    const envelope = this.parseEnvelope(raw);
    if (!envelope) {
      channel.nack(msg, false, false);
      this.logger.warn({ reason: 'invalid_payload' });
      return;
    }
    if (await this.idempotency.isPoisoned(envelope.messageId)) {
      channel.ack(msg, false);
      this.logger.warn({ messageId: envelope.messageId, reason: 'poisoned_skip' });
      return;
    }
    if (await this.idempotency.hasSuccessfulCompletion(envelope.messageId)) {
      channel.ack(msg, false);
      this.logger.log({ messageId: envelope.messageId, reason: 'duplicate_skip' });
      return;
    }
    try {
      await this.dispatcher.dispatch(envelope);
      await this.idempotency.markSuccessful(envelope.messageId);
      channel.ack(msg, false);
      this.logger.log({ messageId: envelope.messageId, status: 'processed' });
    } catch (err) {
      const { requeue } = await this.idempotency.registerFailure(envelope.messageId);
      if (!requeue) {
        await this.idempotency.markPoisoned(envelope.messageId);
        channel.ack(msg, false);
      } else {
        channel.nack(msg, false, false);
      }
      this.logger.error(
        { messageId: envelope.messageId, requeue, err: err instanceof Error ? err.message : err },
        err instanceof Error ? err.stack : undefined,
      );
    }
  }

  private parseEnvelope(raw: unknown): NotificationEventEnvelope | undefined {
    const candidate: EnvelopeDto = plainToInstance<EnvelopeDto, unknown>(
      EnvelopeDto,
      raw,
      {
        enableImplicitConversion: true,
      },
    );
    if (validateSync(candidate).length > 0) {
      return undefined;
    }
    return candidate;
  }
}
