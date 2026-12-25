const DAY_IN_MS = 24 * 60 * 60 * 1000;
const EXPIRING_SOON_DAYS = 30;

// Expiry dates are stored as midnight UTC of the calendar date. "Today" must be the
// shop's calendar date in the same form, or stock would expire at the wrong hour.
function startOfToday(now = new Date()) {
  const timeZone = process.env.SHOP_TIME_ZONE || 'Asia/Kolkata';
  const calendarDate = new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(now);
  return new Date(`${calendarDate}T00:00:00.000Z`);
}

function addDays(date, days) {
  return new Date(date.getTime() + days * DAY_IN_MS);
}

// 0 means "expires today", which can still be sold. A negative number means expired.
function daysUntil(date) {
  return Math.round((date - startOfToday()) / DAY_IN_MS);
}

module.exports = { EXPIRING_SOON_DAYS, startOfToday, addDays, daysUntil };
