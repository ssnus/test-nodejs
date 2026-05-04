import { Injectable, Logger, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import amqp, { AmqpConnectionManager, ChannelWrapper } from 'amqp-connection-manager';
import type { ConfirmChannel } from 'amqplib';
import type { NotificationEventEnvelope } from '../../domain/notification-event.envelope';
import type { EventPublisher } from '../../application/ports/event-publisher.port';

@Injectable()
export class RmqEventPublisher implements EventPublisher, OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(RmqEventPublisher.name);
  private connection!: AmqpConnectionManager;
  private channelWrapper!: ChannelWrapper;
  private queue!: string;

  constructor(private readonly config: ConfigService) {}

  async onModuleInit(): Promise<void> {
    const url = this.config.getOrThrow<string>('RMQ_URL');
    this.queue = this.config.getOrThrow<string>('RMQ_QUEUE');

    this.connection = amqp.connect([url], {
      heartbeatIntervalInSeconds: 60,
      reconnectTimeInSeconds: 5,
    });

    this.connection.on('connect', () => this.logger.log('Connected to RMQ'));
    this.connection.on('disconnect', (err) => this.logger.error('Disconnected from RMQ', err));

    this.channelWrapper = this.connection.createChannel({
      json: true,
      setup: (channel: ConfirmChannel) => {
        return Promise.all([
          channel.assertQueue(this.queue, { durable: true }),
        ]);
      },
    });
  }

  async onModuleDestroy(): Promise<void> {
    if (this.channelWrapper) {
      await this.channelWrapper.close();
    }
    if (this.connection) {
      await this.connection.close();
    }
  }

  async publish(pattern: string, envelope: NotificationEventEnvelope): Promise<void> {
    const payload = {
      pattern,
      data: envelope,
    };

    try {
      await this.channelWrapper.sendToQueue(this.queue, payload, {
        persistent: true,
      });
    } catch (err) {
      this.logger.error(`Failed to publish message: ${envelope.messageId}`, err);
      throw err;
    }
  }
}
