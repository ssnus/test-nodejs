import { HttpModule } from '@nestjs/axios';
import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { join } from 'node:path';
import { SendTelegramNotificationUseCase } from './application/send-telegram-notification.use-case';
import { validateTelegramServiceEnv } from './infrastructure/config/env.validation';
import { TelegramApiClient } from './infrastructure/telegram-api.client';
import { HealthController } from './presentation/http/health.controller';
import { NotificationsController } from './presentation/http/notifications.controller';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: join(process.cwd(), '.env'),
      validate: validateTelegramServiceEnv,
    }),
    HttpModule.register({
      global: true,
      timeout: 20000,
      maxRedirects: 0,
    }),
  ],
  controllers: [HealthController, NotificationsController],
  providers: [SendTelegramNotificationUseCase, TelegramApiClient],
})
export class TelegramModule {}
