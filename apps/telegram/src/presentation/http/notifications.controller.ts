import { Body, Controller, HttpCode, Post, UseGuards } from '@nestjs/common';
import {
  ApiHeader,
  ApiOperation,
  ApiResponse,
  ApiSecurity,
  ApiTags,
} from '@nestjs/swagger';
import { SendTelegramNotificationUseCase } from '../../application/send-telegram-notification.use-case';
import { InternalTokenGuard } from './internal-token.guard';
import { SendNotificationBodyDto } from './send-notification.dto';

@ApiTags('notifications')
@ApiSecurity('internalToken')
@Controller('v1/notifications')
@UseGuards(InternalTokenGuard)
export class NotificationsController {
  constructor(
    private readonly sendNotification: SendTelegramNotificationUseCase,
  ) {}

  @Post()
  @HttpCode(204)
  @ApiOperation({ summary: 'Send Telegram notification' })
  @ApiHeader({ name: 'x-internal-token', required: true })
  @ApiResponse({ status: 204, description: 'Sent' })
  @ApiResponse({ status: 401, description: 'Invalid internal token' })
  async send(@Body() body: SendNotificationBodyDto): Promise<void> {
    await this.sendNotification.execute({
      messageId: body.messageId,
      text: body.text,
    });
  }
}
