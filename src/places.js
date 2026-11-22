// Starting example trips, shown the first time you open the app
// (before you've added or deleted anything yourself).
// lat = latitude (north/south), lng = longitude (east/west).
export const DEFAULT_TRIPS = [
  { id: 'example-london', name: 'London', lat: 51.5074, lng: -0.1278, days: 5 },
  { id: 'example-buenos-aires', name: 'Buenos Aires', lat: -34.6037, lng: -58.3816, days: 365 },
  { id: 'example-mexico-city', name: 'Mexico City', lat: 19.4326, lng: -99.1332, days: 7 },
];

// Why log(days + 1)?
// If we used raw days, Buenos Aires (365) would be 73x hotter than London (5),
// so London would be nearly invisible. A logarithm squashes big numbers:
//   London:       log(6)   ≈ 1.8
//   Mexico City:  log(8)   ≈ 2.1
//   Buenos Aires: log(366) ≈ 5.9
// Now Buenos Aires is only ~3x hotter, and short trips still glow.
// The "+ 1" keeps a 0-day entry from becoming log(0), which is -Infinity.
export function weightFor(days) {
  return Math.log(days + 1);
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
