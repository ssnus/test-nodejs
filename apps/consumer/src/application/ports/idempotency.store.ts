export const IDEMPOTENCY_STORE = Symbol('IDEMPOTENCY_STORE');

export interface IdempotencyStore {
  hasSuccessfulCompletion(messageId: string): Promise<boolean>;
  markSuccessful(messageId: string): Promise<void>;
  isPoisoned(messageId: string): Promise<boolean>;
  markPoisoned(messageId: string): Promise<void>;
  registerFailure(messageId: string): Promise<{ requeue: boolean }>;
}
