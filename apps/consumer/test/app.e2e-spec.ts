import { Test, TestingModule } from '@nestjs/testing';
import { randomUUID } from 'node:crypto';
import { ProcessNotificationMessageHandler } from '../src/application/process-notification-message.handler';
import { IDEMPOTENCY_STORE } from '../src/application/ports/idempotency.store';
import {
  NOTIFICATION_DISPATCHER,
  type NotificationDispatcher,
} from '../src/application/ports/notification-dispatcher.port';
import { MemoryIdempotencyStore } from '../src/infrastructure/idempotency/memory-idempotency.store';

describe('Consumer handler (integration-style)', () => {
  let handler: ProcessNotificationMessageHandler;
  let dispatcher: jest.Mocked<NotificationDispatcher>;
  let idempotency: MemoryIdempotencyStore;

  beforeEach(async () => {
    dispatcher = { dispatch: jest.fn().mockResolvedValue(undefined) };
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ProcessNotificationMessageHandler,
        MemoryIdempotencyStore,
        { provide: IDEMPOTENCY_STORE, useExisting: MemoryIdempotencyStore },
        { provide: NOTIFICATION_DISPATCHER, useValue: dispatcher },
      ],
    }).compile();
    handler = module.get(ProcessNotificationMessageHandler);
    idempotency = module.get(MemoryIdempotencyStore);
  });

  it('invokes dispatcher for valid payload', async () => {
    const messageId = randomUUID();
    const channel = {
      ack: jest.fn(),
      nack: jest.fn(),
    };
    const msg = {};
    const context = {
      getChannelRef: () => channel,
      getMessage: () => msg,
    };
    await handler.handle(
      {
        messageId,
        eventType: 't',
        payload: {},
        occurredAt: new Date().toISOString(),
      },
      context as never,
    );
    expect(dispatcher.dispatch.mock.calls.length).toBe(1);
    expect(channel.ack.mock.calls.length).toBe(1);
    await expect(idempotency.hasSuccessfulCompletion(messageId)).resolves.toBe(true);
  });
});
