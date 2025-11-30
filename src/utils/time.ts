const DISPLAY_FORMATTER = new Intl.DateTimeFormat(undefined, {
  weekday: 'short',
  month: 'short',
  day: 'numeric',
  year: 'numeric',
  hour: 'numeric',
  minute: '2-digit',
});

export function nowUtcISO(): string {
  return new Date().toISOString();
}

export function formatTimestampForDisplay(isoUtc: string): string {
  const date = new Date(isoUtc);
  return `[${DISPLAY_FORMATTER.format(date)}]`;
}
