import { ConfigService } from '@nestjs/config';
import Redis from 'ioredis';

export function createRedisClient(config: ConfigService): Redis {
  return new Redis(config.getOrThrow<string>('REDIS_URL'), {
    maxRetriesPerRequest: 3,
    enableReadyCheck: true,
  });
}
