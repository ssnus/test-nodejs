export function truncateTelegramMessage(
  text: string,
  maxCodePoints = 4096,
): string {
  return [...text].slice(0, maxCodePoints).join('');
}
