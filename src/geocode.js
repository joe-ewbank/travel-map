// "Geocoding" = turning a place name ("Lisbon") into coordinates (lat/lng).
// "Reverse geocoding" = the opposite: coordinates -> place (we use it to find
// which country an older trip is in).
// We use Nominatim, OpenStreetMap's free geocoder. Its usage rules:
//   - at most 1 request per second
//   - no search-as-you-type (so we only search when you press the button)
//   - credit OpenStreetMap (already shown in the map's corner)
// Full policy: https://operations.osmfoundation.org/policies/nominatim/

const NOMINATIM_URL = 'https://nominatim.openstreetmap.org';

// Rate limit, shared by every kind of request: if the last request was under
// ~1 second ago, wait the difference before sending the next one.
let lastRequestTime = 0;
async function waitYourTurn() {
  const waitMs = lastRequestTime + 1100 - Date.now();
  lastRequestTime = Math.max(Date.now(), lastRequestTime + 1100); // book our slot
  if (waitMs > 0) {
    await new Promise((resolve) => setTimeout(resolve, waitMs));
  }
}

export async function searchPlaces(query) {
  await waitYourTurn();

  // URLSearchParams builds the "?q=...&format=..." part of the URL safely
  // (e.g. turning spaces into %20).
  const params = new URLSearchParams({
    q: query,
    format: 'jsonv2',
    limit: '5', // up to 5 matches to choose from
    layer: 'address', // only towns/cities/regions/countries, not shops or stations
    addressdetails: '1', // include the address parts, so we get the country
    'accept-language': 'en', // English names where available
  });

  // fetch() sends the request; "await" pauses here until the answer arrives.
  const response = await fetch(`${NOMINATIM_URL}/search?${params}`);
  if (!response.ok) {
    throw new Error(`Search failed (status ${response.status})`);
  }
  const results = await response.json();

  // Reshape Nominatim's answer into just the fields our app uses.
  return results.map((r) => ({
    id: `${r.osm_type}-${r.osm_id}`, // a unique ID from OpenStreetMap
    name: r.name || r.display_name.split(',')[0], // short name, e.g. "Buenos Aires"
    label: r.display_name, // full name, e.g. "Buenos Aires, ..., Argentina"
    type: r.addresstype, // e.g. "city", "state", "country"
    lat: parseFloat(r.lat), // Nominatim sends numbers as text, so convert them
    lng: parseFloat(r.lon),
    // Two-letter country code, e.g. "AR" for Argentina. "?." means "only if it
    // exists", so a result without a country gives null instead of crashing.
    countryCode: r.address?.country_code?.toUpperCase() ?? null,
  }));
}

// Which country is this point in? Returns a code like "AR", or null if the
// point isn't in any country (e.g. the middle of the ocean).
export async function countryAt(lat, lng) {
  await waitYourTurn();
  const params = new URLSearchParams({
    lat: String(lat),
    lon: String(lng),
    format: 'jsonv2',
    zoom: '3', // 3 = country level; we don't need street details
    'accept-language': 'en',
  });
  const response = await fetch(`${NOMINATIM_URL}/reverse?${params}`);
  if (!response.ok) {
    throw new Error(`Lookup failed (status ${response.status})`);
  }
  const result = await response.json();
  return result.address?.country_code?.toUpperCase() ?? null;
}
