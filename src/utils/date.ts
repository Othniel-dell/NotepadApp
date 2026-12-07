/**
 * Formats a timestamp for note cards:
 * - Within 2 minutes: "Now"
 * - Same day: "HH:MM"
 * - Same year: "MM/DD"
 * - Older: "MM/DD/YY"
 */
export function formatCardDate(timestamp: number): string {
  const now = Date.now();
  const diffMs = now - timestamp;

  if (diffMs >= 0 && diffMs < 2 * 60 * 1000) {
    return 'Now';
  }

  const date = new Date(timestamp);
  const current = new Date(now);

  const isSameDay =
    date.getFullYear() === current.getFullYear() &&
    date.getMonth() === current.getMonth() &&
    date.getDate() === current.getDate();

  if (isSameDay) {
    const hours = date.getHours().toString().padStart(2, '0');
    const minutes = date.getMinutes().toString().padStart(2, '0');
    return `${hours}:${minutes}`;
  }

  const month = (date.getMonth() + 1).toString().padStart(2, '0');
  const day = date.getDate().toString().padStart(2, '0');

  if (date.getFullYear() === current.getFullYear()) {
    return `${month}/${day}`;
  }

  const year = date.getFullYear().toString().slice(-2);
  return `${month}/${day}/${year}`;
}

/**
 * Formats a timestamp for the note editor header, e.g. "Dec 7, 10:14 AM".
 */
export function formatEditorDate(timestamp: number): string {
  const date = new Date(timestamp);
  return date.toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

/**
 * Formats milliseconds into m:ss (e.g. 0:05, 1:23).
 */
export function formatDuration(ms: number): string {
  const totalSeconds = Math.max(0, Math.floor(ms / 1000));
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${seconds.toString().padStart(2, '0')}`;
}
