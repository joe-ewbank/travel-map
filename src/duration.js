// Trips are stored as a single number of days. These helpers convert
// between that and the years / months / days you type in.
// Using fixed lengths keeps it simple (real months vary, but close enough here).
export const DAYS_PER_YEAR = 365;
export const DAYS_PER_MONTH = 30;

// The quick duration buttons. Rough is fine: on a log scale,
// 13 days and "2 weeks" look the same on the map.
export const DURATION_PRESETS = [
  { label: 'A few days', days: 3 },
  { label: '1 week', days: 7 },
  { label: '2 weeks', days: 14 },
  { label: '1 month', days: 30 },
  { label: '3 months', days: 90 },
  { label: '6 months', days: 180 },
  { label: '1 year', days: 365 },
];

// Turns what's typed in a number box into a whole number.
// Empty box = 0. Anything that isn't a whole number >= 0 gives NaN ("not a number").
export function parseWhole(text) {
  if (text.trim() === '') return 0;
  return /^d+$/.test(text.trim()) ? Number(text) : NaN;
}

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

// Short label for a duration: the button's name if it matches one
// ("2 weeks"), otherwise the full version ("10 days").
export function durationLabel(totalDays) {
  const preset = DURATION_PRESETS.find((p) => p.days === totalDays);
  return preset ? preset.label : formatDuration(totalDays);
}
