import type { NotificationEventEnvelope } from '../../domain/notification-event.envelope';

export const EVENT_PUBLISHER = Symbol('EVENT_PUBLISHER');

export interface EventPublisher {
  publish(pattern: string, envelope: NotificationEventEnvelope): Promise<void>;
}
