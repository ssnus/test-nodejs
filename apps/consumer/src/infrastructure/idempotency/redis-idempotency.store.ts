import { Inject, Injectable, Logger, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Redis from 'ioredis';
import type { IdempotencyStore } from '../../application/ports/idempotency.store';
import { REDIS_CLIENT } from '../redis/redis.tokens';

@Injectable()
export class RedisIdempotencyStore implements IdempotencyStore, OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(RedisIdempotencyStore.name);
  private readonly maxRetries = 3;
  private readonly keyOk = (id: string) => `idem:ok:${id}`;
  private readonly keyPoison = (id: string) => `idem:poison:${id}`;
  private readonly keyFail = (id: string) => `idem:fail:${id}`;

  constructor(
    @Inject(REDIS_CLIENT) private readonly redis: Redis,
    private readonly config: ConfigService,
  ) {}

  async onModuleInit(): Promise<void> {
    await this.redis.ping();
    this.logger.log('redis_connected');
  }

  async onModuleDestroy(): Promise<void> {
    await this.redis.quit();
  }

  private ttlSeconds(): number {
    return this.config.getOrThrow<number>('IDEMPOTENCY_TTL_SECONDS');
  }

  private checkConnection(): void {
    if (this.redis.status !== 'ready') {
      throw new Error('Redis is not ready');
    }
  }

  async hasSuccessfulCompletion(messageId: string): Promise<boolean> {
    this.checkConnection();
    const v = await this.redis.exists(this.keyOk(messageId));
    return v === 1;
  }

  async markSuccessful(messageId: string): Promise<void> {
    this.checkConnection();
    const ttl = this.ttlSeconds();
    const pipeline = this.redis.pipeline();
    pipeline.del(this.keyFail(messageId));
    pipeline.set(this.keyOk(messageId), '1', 'EX', ttl);
    pipeline.del(this.keyPoison(messageId));
    await pipeline.exec();
  }

  async isPoisoned(messageId: string): Promise<boolean> {
    this.checkConnection();
    const v = await this.redis.exists(this.keyPoison(messageId));
    return v === 1;
  }

  async markPoisoned(messageId: string): Promise<void> {
    this.checkConnection();
    const ttl = this.ttlSeconds();
    const pipeline = this.redis.pipeline();
    pipeline.del(this.keyFail(messageId));
    pipeline.set(this.keyPoison(messageId), '1', 'EX', ttl);
    await pipeline.exec();
  }

  async registerFailure(messageId: string): Promise<{ requeue: boolean }> {
    this.checkConnection();
    const ttl = this.ttlSeconds();
    const key = this.keyFail(messageId);
    const n = await this.redis.incr(key);
    if (n === 1) {
      await this.redis.expire(key, ttl);
    }
    return { requeue: n < this.maxRetries };
  }
}
