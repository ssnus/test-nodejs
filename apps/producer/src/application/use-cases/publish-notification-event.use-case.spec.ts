import { Test, TestingModule } from '@nestjs/testing';
import { ConfigService } from '@nestjs/config';
import { randomUUID } from 'node:crypto';
import { EVENT_PUBLISHER, type EventPublisher } from '../ports/event-publisher.port';
import { PublishNotificationEventUseCase } from './publish-notification-event.use-case';

describe('PublishNotificationEventUseCase', () => {
  let useCase: PublishNotificationEventUseCase;
  let publisher: jest.Mocked<EventPublisher>;

  beforeEach(async () => {
    publisher = { publish: jest.fn().mockResolvedValue(undefined) };
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PublishNotificationEventUseCase,
        { provide: EVENT_PUBLISHER, useValue: publisher },
        {
          provide: ConfigService,
          useValue: { getOrThrow: () => 'notifications.dispatch' },
        },
      ],
    }).compile();
    useCase = module.get(PublishNotificationEventUseCase);
  });

  it('publishes envelope with same message id', async () => {
    const messageId = randomUUID();
    const result = await useCase.execute({
      messageId,
      eventType: 'x',
      payload: { k: 'v' },
    });
    expect(result.published).toBe(true);
    expect(result.messageId).toBe(messageId);
    expect(publisher.publish.mock.calls[0]?.[0]).toBe('notifications.dispatch');
    expect(publisher.publish.mock.calls[0]?.[1]).toEqual(
      expect.objectContaining({
        messageId,
        eventType: 'x',
        payload: { k: 'v' },
      }),
    );
  });
});
