// Expiry dates are plain calendar dates stored as midnight UTC, so show them in UTC
const expiryFormat = new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium', timeZone: 'UTC' });
const timeFormat = new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium', timeStyle: 'short' });

export const formatExpiry = (date) => expiryFormat.format(new Date(date));
export const formatTime = (date) => timeFormat.format(new Date(date));

const days = (count) => `${count} ${count === 1 ? 'day' : 'days'}`;

export function formatDaysLeft(daysLeft) {
  if (daysLeft < 0) return `Expired ${days(-daysLeft)} ago`;
  if (daysLeft === 0) return 'Expires today';
  return `${days(daysLeft)} left`;
}

// "10 from B1 and 5 from B2"
export function describeBatches(batches) {
  return new Intl.ListFormat('en').format(batches.map((b) => `${b.quantity} from ${b.batchNo}`));
}
