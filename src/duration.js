// Trips are stored as a single number of days. These helpers convert
// between that and the years / months / days you type in.
// Using fixed lengths keeps it simple (real months vary, but close enough here).
export const DAYS_PER_YEAR = 365;
export const DAYS_PER_MONTH = 30;

export function toDays({ years, months, days }) {
  return years * DAYS_PER_YEAR + months * DAYS_PER_MONTH + days;
}

// 400 -> "1 year, 1 month, 5 days"
export function formatDuration(totalDays) {
  const years = Math.floor(totalDays / DAYS_PER_YEAR);
  const afterYears = totalDays % DAYS_PER_YEAR; // % = "remainder after dividing"
  const months = Math.floor(afterYears / DAYS_PER_MONTH);
  const days = afterYears % DAYS_PER_MONTH;

  const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;
  const parts = [];
  if (years) parts.push(plural(years, 'year'));
  if (months) parts.push(plural(months, 'month'));
  if (days) parts.push(plural(days, 'day'));
  return parts.join(', ') || '0 days';
}
