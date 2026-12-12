// Helpers for places. Each place has lat = latitude (north/south)
// and lng = longitude (east/west).

// If two places are closer than this, we treat them as the same place
// (e.g. adding "Barcelona" twice adds the days together).
export const SAME_PLACE_KM = 15;

// The quick-pick cities shown as buttons. Because their coordinates and
// country are stored right here, tapping one is instant: no internet search.
// Feel free to add, remove or reorder cities. To find a city's coordinates,
// search it on openstreetmap.org and look at the numbers in the address bar.
// countryCode = the two-letter country code (GB, FR, US...).
export const POPULAR_CITIES = [
  { name: 'London', lat: 51.5074, lng: -0.1278, countryCode: 'GB' },
  { name: 'Paris', lat: 48.8566, lng: 2.3522, countryCode: 'FR' },
  { name: 'Barcelona', lat: 41.3874, lng: 2.1686, countryCode: 'ES' },
  { name: 'Madrid', lat: 40.4168, lng: -3.7038, countryCode: 'ES' },
  { name: 'Rome', lat: 41.9028, lng: 12.4964, countryCode: 'IT' },
  { name: 'Amsterdam', lat: 52.3676, lng: 4.9041, countryCode: 'NL' },
  { name: 'Berlin', lat: 52.52, lng: 13.405, countryCode: 'DE' },
  { name: 'Lisbon', lat: 38.7223, lng: -9.1393, countryCode: 'PT' },
  { name: 'Istanbul', lat: 41.0082, lng: 28.9784, countryCode: 'TR' },
  { name: 'Dubai', lat: 25.2048, lng: 55.2708, countryCode: 'AE' },
  { name: 'New York', lat: 40.7128, lng: -74.006, countryCode: 'US' },
  { name: 'Los Angeles', lat: 34.0522, lng: -118.2437, countryCode: 'US' },
  { name: 'Toronto', lat: 43.6532, lng: -79.3832, countryCode: 'CA' },
  { name: 'Mexico City', lat: 19.4326, lng: -99.1332, countryCode: 'MX' },
  { name: 'Rio de Janeiro', lat: -22.9068, lng: -43.1729, countryCode: 'BR' },
  { name: 'Buenos Aires', lat: -34.6037, lng: -58.3816, countryCode: 'AR' },
  { name: 'Cape Town', lat: -33.9249, lng: 18.4241, countryCode: 'ZA' },
  { name: 'Marrakech', lat: 31.6295, lng: -7.9811, countryCode: 'MA' },
  { name: 'Bangkok', lat: 13.7563, lng: 100.5018, countryCode: 'TH' },
  { name: 'Singapore', lat: 1.3521, lng: 103.8198, countryCode: 'SG' },
  { name: 'Bali', lat: -8.4095, lng: 115.1889, countryCode: 'ID' },
  { name: 'Hong Kong', lat: 22.3193, lng: 114.1694, countryCode: 'HK' },
  { name: 'Tokyo', lat: 35.6762, lng: 139.6503, countryCode: 'JP' },
  { name: 'Sydney', lat: -33.8688, lng: 151.2093, countryCode: 'AU' },
].map((city) => ({
  ...city,
  // Give each city an id like "popular-new-york". ".map" runs this on every city.
  id: 'popular-' + city.name.toLowerCase().replace(/ /g, '-'),
}));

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
