export interface NotificationEventEnvelope {
  messageId: string;
  eventType: string;
  payload: Record<string, unknown>;
  occurredAt: string;
}
