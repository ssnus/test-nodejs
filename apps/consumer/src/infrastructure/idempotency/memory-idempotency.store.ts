import { Injectable } from '@nestjs/common';
import type { IdempotencyStore } from '../../application/ports/idempotency.store';

@Injectable()
export class MemoryIdempotencyStore implements IdempotencyStore {
  private readonly successes = new Set<string>();
  private readonly poisoned = new Set<string>();
  private readonly failures = new Map<string, number>();
  private readonly maxRetries = 3;

  hasSuccessfulCompletion(messageId: string): Promise<boolean> {
    return Promise.resolve(this.successes.has(messageId));
  }

  markSuccessful(messageId: string): Promise<void> {
    this.successes.add(messageId);
    this.failures.delete(messageId);
    this.poisoned.delete(messageId);
    return Promise.resolve();
  }

  isPoisoned(messageId: string): Promise<boolean> {
    return Promise.resolve(this.poisoned.has(messageId));
  }

  markPoisoned(messageId: string): Promise<void> {
    this.poisoned.add(messageId);
    this.failures.delete(messageId);
    return Promise.resolve();
  }

  registerFailure(messageId: string): Promise<{ requeue: boolean }> {
    const next = (this.failures.get(messageId) ?? 0) + 1;
    this.failures.set(messageId, next);
    return Promise.resolve({ requeue: next < this.maxRetries });
  }
}
