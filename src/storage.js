// Saving trips in the browser's localStorage: a small key/value store that
// survives page refreshes. It only lives in THIS browser on THIS computer.
// When we add a backend later, this is the only file that needs to change.
import { DEFAULT_TRIPS } from './places';

// The "v1" lets us change the data format later without reading old data wrongly.
const STORAGE_KEY = 'heatmap-trips-v1';

export function loadTrips() {
  // localStorage can throw an error (e.g. in private browsing), so we wrap it
  // in try/catch and fall back to the examples if anything goes wrong.
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const trips = JSON.parse(saved); // turn the saved text back into an array
      if (Array.isArray(trips)) return trips;
    }
  } catch {
    // ignore and use the defaults below
  }
  return DEFAULT_TRIPS;
}

export function saveTrips(trips) {
  try {
    // localStorage can only hold text, so we turn the array into JSON text.
    localStorage.setItem(STORAGE_KEY, JSON.stringify(trips));
  } catch {
    // If saving fails, the app still works; trips just won't survive a refresh.
  }
}
