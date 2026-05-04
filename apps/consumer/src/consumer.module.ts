import { HttpModule } from '@nestjs/axios';
import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { join } from 'node:path';
import { ProcessNotificationMessageHandler } from './application/process-notification-message.handler';
import { IDEMPOTENCY_STORE } from './application/ports/idempotency.store';
import { NOTIFICATION_DISPATCHER } from './application/ports/notification-dispatcher.port';
import { validateConsumerEnv } from './infrastructure/config/env.validation';
import { TelegramNotificationDispatcher } from './infrastructure/http/telegram-notification.dispatcher';
import { RedisIdempotencyStore } from './infrastructure/idempotency/redis-idempotency.store';
import { NotificationEventConsumer } from './infrastructure/messaging/notification-event.consumer';
import { createRedisClient } from './infrastructure/redis/redis-client.factory';
import { REDIS_CLIENT } from './infrastructure/redis/redis.tokens';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: join(process.cwd(), '.env'),
      validate: validateConsumerEnv,
    }),
    HttpModule.register({
      global: true,
      timeout: 20000,
      maxRedirects: 0,
    }),
  ],
  controllers: [NotificationEventConsumer],
  providers: [
    ProcessNotificationMessageHandler,
    {
      provide: REDIS_CLIENT,
      useFactory: (config: ConfigService) => createRedisClient(config),
      inject: [ConfigService],
    },
    {
      provide: IDEMPOTENCY_STORE,
      useClass: RedisIdempotencyStore,
    },
    {
      provide: NOTIFICATION_DISPATCHER,
      useClass: TelegramNotificationDispatcher,
    },
  ],
})
export class ConsumerModule {}
