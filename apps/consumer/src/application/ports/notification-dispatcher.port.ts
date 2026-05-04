import type { NotificationEventEnvelope } from '../../domain/notification-event.envelope';

export const NOTIFICATION_DISPATCHER = Symbol('NOTIFICATION_DISPATCHER');

export interface NotificationDispatcher {
  dispatch(envelope: NotificationEventEnvelope): Promise<void>;
}
