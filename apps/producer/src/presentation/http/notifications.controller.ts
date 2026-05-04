import { Body, Controller, HttpCode, Post, UseGuards } from '@nestjs/common';
import { ApiHeader, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { PublishNotificationEventUseCase } from '../../application/use-cases/publish-notification-event.use-case';
import { ApiKeyGuard } from './api-key.guard';
import { PublishNotificationBodyDto } from './publish-notification.dto';

@ApiTags('notifications')
@Controller('v1/notifications')
@UseGuards(ApiKeyGuard)
export class NotificationsController {
  constructor(private readonly publishNotification: PublishNotificationEventUseCase) {}

  @Post('events')
  @HttpCode(202)
  @ApiOperation({ summary: 'Publish notification event to RabbitMQ' })
  @ApiHeader({ name: 'x-api-key', required: false })
  @ApiResponse({ status: 202, description: 'Accepted for delivery' })
  @ApiResponse({ status: 401, description: 'Invalid or missing API key' })
  async publishEvent(@Body() body: PublishNotificationBodyDto) {
    return this.publishNotification.execute({
      messageId: body.messageId,
      eventType: body.eventType,
      payload: body.payload,
    });
  }
}
