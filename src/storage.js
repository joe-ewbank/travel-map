// Saving things in the browser's localStorage: a small key/value store that
// survives page refreshes. It only lives in THIS browser on THIS device.
// When we add a backend later, this is the only file that needs to change.

// The "v1" lets us change the data format later without reading old data wrongly.
const TRIPS_KEY = 'heatmap-trips-v1';
const PROFILE_KEY = 'heatmap-profile-v1';

// Reads a saved value and turns it back from text into data.
// Returns null if there's nothing saved or anything goes wrong.
// (localStorage can throw errors, e.g. in some private-browsing modes.)
function load(key) {
  try {
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : null;
  } catch {
    return null;
  }
}

function save(key, value) {
  try {
    // localStorage can only hold text, so we turn the data into JSON text.
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // If saving fails, the app still works; it just won't survive a refresh.
  }
}

export function loadTrips() {
  const trips = load(TRIPS_KEY);
  if (!Array.isArray(trips)) return []; // first visit: start with an empty map
  // Older versions of the app started everyone with example trips
  // (ids like "example-london"). Remove those so they don't skew the stats.
  return trips.filter((t) => !String(t.id).startsWith('example-'));
}

export function saveTrips(trips) {
  save(TRIPS_KEY, trips);
}

// The profile is either:
//   null                -> first visit, show the welcome screen
//   { skipped: true }   -> they chose "Skip for now"
//   { birthYear, birthMonth, hometown } -> filled in
export function loadProfile() {
  return load(PROFILE_KEY);
}

export function saveProfile(profile) {
  save(PROFILE_KEY, profile);
}
