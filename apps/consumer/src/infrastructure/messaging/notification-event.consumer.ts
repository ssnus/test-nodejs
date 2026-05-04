import { Controller } from '@nestjs/common';
import { Ctx, EventPattern, Payload, RmqContext } from '@nestjs/microservices';
import { ProcessNotificationMessageHandler } from '../../application/process-notification-message.handler';
import { NOTIFICATION_EVENT_PATTERN } from '../config/event-pattern';

@Controller()
export class NotificationEventConsumer {
  constructor(private readonly processor: ProcessNotificationMessageHandler) {}

  @EventPattern(NOTIFICATION_EVENT_PATTERN)
  async onNotification(@Payload() payload: unknown, @Ctx() context: RmqContext) {
    await this.processor.handle(payload, context);
  }
}
