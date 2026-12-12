// Helpers for places. Each place has lat = latitude (north/south)
// and lng = longitude (east/west).

// Anything this long or longer counts as "maximum heat" (full red, biggest blob).
export const MAX_HEAT_DAYS = 2 * 365;

// Makes the gap between short and long stays bigger. 1 = plain log scale;
// higher numbers push short trips further down. Try 1.5–2.5 if you want to tweak it.
const CONTRAST = 1.6;

// Turns a number of days into a "heat score" from 0 (tiny) to 1 (maximum).
//
// Step 1, log scale: log(days) / log(MAX_HEAT_DAYS). A logarithm squashes big
// numbers, so short trips aren't invisible next to long ones:
//   1 day ≈ 0.00   1 week ≈ 0.30   1 month ≈ 0.52   1 year ≈ 0.89   2 years = 1
// Step 2, contrast: raise that to the power CONTRAST, which shrinks small
// numbers much more than big ones:
//   1 week ≈ 0.14   1 month ≈ 0.35   1 year ≈ 0.83
//
// The scale is FIXED (it doesn't depend on your other trips), so a week
// always looks like a week, whatever else is on your map.
export function heatScore(days) {
  const logScale = Math.log(Math.max(days, 1)) / Math.log(MAX_HEAT_DAYS);
  const clamped = Math.min(1, Math.max(0, logScale)); // keep it between 0 and 1
  return clamped ** CONTRAST;
}

// Straight-line distance between two places in km (the "haversine" formula,
// which accounts for the Earth being round). Used to spot repeat visits.
export function distanceKm(a, b) {
  const toRad = (deg) => (deg * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.sqrt(h)); // 6371 km = Earth's radius
}
