import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { join } from 'node:path';
import { EVENT_PUBLISHER } from './application/ports/event-publisher.port';
import { PublishNotificationEventUseCase } from './application/use-cases/publish-notification-event.use-case';
import { validateProducerEnv } from './infrastructure/config/env.validation';
import { RmqEventPublisher } from './infrastructure/messaging/rmq-event.publisher';
import { HealthController } from './presentation/http/health.controller';
import { NotificationsController } from './presentation/http/notifications.controller';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: join(process.cwd(), '.env'),
      validate: validateProducerEnv,
    }),
  ],
  controllers: [HealthController, NotificationsController],
  providers: [
    PublishNotificationEventUseCase,
    {
      provide: EVENT_PUBLISHER,
      useClass: RmqEventPublisher,
    },
  ],
})
export class AppModule {}
