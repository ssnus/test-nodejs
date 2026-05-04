function notificationEventPattern(): string {
  const v = process.env.RMQ_NOTIFICATION_PATTERN;
  if (v == null || v === '') {
    throw new Error('RMQ_NOTIFICATION_PATTERN is required');
  }
  return v;
}

export const NOTIFICATION_EVENT_PATTERN = notificationEventPattern();
