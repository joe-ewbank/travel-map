import { useEffect, useRef, useState } from 'react';
import HeatMap from './HeatMap';
import PlacesPicker from './PlacesPicker';
import TripList from './TripList';
import StatsBar from './StatsBar';
import Welcome from './Welcome';
import { loadTrips, saveTrips, loadProfile, saveProfile } from './storage';
import { distanceKm, SAME_PLACE_KM } from './places';
import { countryAt } from './geocode';

export default function App() {
  // The list of trips lives here, in App, because the map, the side panel
  // AND the stats bar all need it. This is called "lifting state up" in React.
  // Passing loadTrips (without calling it) means it only runs on first load.
  const [trips, setTrips] = useState(loadTrips);
  const [profile, setProfile] = useState(loadProfile);
  // Which version of the welcome pop-up is showing:
  //   'first' = both steps (very first visit, nothing saved yet)
  //   'edit'  = just your details (opened with the ⚙ button)
  //   null    = hidden
  const [welcome, setWelcome] = useState(() => (loadProfile() === null ? 'first' : null));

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

  // From the search: if you've already been there, ADD the days
  // (e.g. a second visit to the same city).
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

  // From the city grid: SET the time for that city (add it, or change it).
  function setTripDays(city, days) {
    setTrips((prev) => {
      const existing = prev.find((t) => distanceKm(t, city) < SAME_PLACE_KM);
      if (existing) {
        return prev.map((t) => (t === existing ? { ...t, days } : t));
      }
      return [
        ...prev,
        {
          id: city.id,
          name: city.name,
          lat: city.lat,
          lng: city.lng,
          countryCode: city.countryCode,
          days,
        },
      ];
    });
  }

  function removeTrip(id) {
    setTrips((prev) => prev.filter((t) => t.id !== id));
  }

  // Skipping on the first visit: remember that, so we don't ask every time.
  function handleSkipProfile() {
    if (profile === null) setProfile({ skipped: true });
  }

  function handleCloseWelcome() {
    handleSkipProfile(); // in case the pop-up closes before anything was saved
    setWelcome(null);
  }

  // The hometown, if you've given one (a skipped profile has none).
  const hometown = profile?.hometown ?? null;

  return (
    <>
      <HeatMap trips={trips} />
      <StatsBar trips={trips} profile={profile} onEditProfile={() => setWelcome('edit')} />
      <aside className="panel">
        <PlacesPicker
          trips={trips}
          hometown={hometown}
          onSetDays={setTripDays}
          onAdd={addTrip}
          onRemove={removeTrip}
        />
        <TripList trips={trips} onRemove={removeTrip} />
      </aside>
      {/* "&&" here means: only draw the pop-up when "welcome" isn't null */}
      {welcome && (
        <Welcome
          isFirstVisit={welcome === 'first'}
          // A skipped profile has nothing to pre-fill, so treat it like "not set".
          profile={profile?.skipped ? null : profile}
          onSave={setProfile}
          onSkip={handleSkipProfile}
          onClose={handleCloseWelcome}
          trips={trips}
          onSetDays={setTripDays}
          onAdd={addTrip}
          onRemove={removeTrip}
        />
      )}
    </>
  );
}
