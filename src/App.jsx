import { useEffect, useRef, useState } from 'react';
import HeatMap from './HeatMap';
import AddTripForm from './AddTripForm';
import TripList from './TripList';
import StatsBar from './StatsBar';
import Welcome from './Welcome';
import { loadTrips, saveTrips, loadProfile, saveProfile } from './storage';
import { distanceKm } from './places';
import { countryAt } from './geocode';

// If a new trip is within this distance of one you already have,
// we treat it as the same place and add the days together.
const SAME_PLACE_KM = 15;

export default function App() {
  // The list of trips lives here, in App, because the map, the side panel
  // AND the stats bar all need it. This is called "lifting state up" in React.
  // Passing loadTrips (without calling it) means it only runs on first load.
  const [trips, setTrips] = useState(loadTrips);
  const [profile, setProfile] = useState(loadProfile);
  // Show the welcome pop-up on the very first visit (nothing saved yet).
  const [showWelcome, setShowWelcome] = useState(() => loadProfile() === null);

  // Whenever "trips" or "profile" changes, save it to the browser.
  useEffect(() => {
    saveTrips(trips);
  }, [trips]);
  useEffect(() => {
    if (profile !== null) saveProfile(profile);
  }, [profile]);

  // Trips added before we stored countries don't have a countryCode.
  // Look each one up (one per second, Nominatim's rule) and fill it in.
  // The ref remembers which lookups are already running, so we never
  // look up the same trip twice at once.
  const lookingUp = useRef(new Set());
  useEffect(() => {
    const missing = trips.filter(
      (t) => t.countryCode === undefined && !lookingUp.current.has(t.id)
    );
    missing.forEach((t) => lookingUp.current.add(t.id));

    // An "async" function so we can "await" each lookup in turn.
    async function lookUpAll() {
      for (const trip of missing) {
        try {
          const code = await countryAt(trip.lat, trip.lng);
          setTrips((prev) =>
            prev.map((t) => (t.id === trip.id ? { ...t, countryCode: code } : t))
          );
        } catch {
          // Offline or the service is busy: leave it, we'll try on the next visit.
        }
      }
    }
    if (missing.length > 0) lookUpAll();
  }, [trips]);

  function addTrip(newTrip) {
    // We pass a function to setTrips that receives the current list (prev)
    // and returns a NEW list. React state should be replaced, never edited in place.
    setTrips((prev) => {
      const existing = prev.find((t) => distanceKm(t, newTrip) < SAME_PLACE_KM);
      if (existing) {
        return prev.map((t) => (t === existing ? { ...t, days: t.days + newTrip.days } : t));
      }
      return [...prev, newTrip];
    });
  }

  function removeTrip(id) {
    setTrips((prev) => prev.filter((t) => t.id !== id));
  }

  function handleSaveProfile(newProfile) {
    setProfile(newProfile);
    setShowWelcome(false);
  }

  function handleCloseWelcome() {
    // Skipping on the first visit: remember that, so we don't ask every time.
    if (profile === null) setProfile({ skipped: true });
    setShowWelcome(false);
  }

  return (
    <>
      <HeatMap trips={trips} />
      <StatsBar trips={trips} profile={profile} onEditProfile={() => setShowWelcome(true)} />
      <aside className="panel">
        <AddTripForm onAdd={addTrip} />
        <TripList trips={trips} onRemove={removeTrip} />
      </aside>
      {/* "&&" here means: only draw the pop-up when showWelcome is true */}
      {showWelcome && (
        <Welcome
          // A skipped profile has nothing to pre-fill, so treat it like "not set".
          profile={profile?.skipped ? null : profile}
          onSave={handleSaveProfile}
          onClose={handleCloseWelcome}
        />
      )}
    </>
  );
}
