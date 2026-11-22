import { useEffect, useState } from 'react';
import HeatMap from './HeatMap';
import AddTripForm from './AddTripForm';
import TripList from './TripList';
import { loadTrips, saveTrips } from './storage';
import { distanceKm } from './places';

// If a new trip is within this distance of one you already have,
// we treat it as the same place and add the days together.
const SAME_PLACE_KM = 15;

export default function App() {
  // The list of trips lives here, in App, because BOTH the map and the
  // side panel need it. This is called "lifting state up" in React.
  // Passing loadTrips (without calling it) means it only runs on first load.
  const [trips, setTrips] = useState(loadTrips);

  // Whenever "trips" changes, save it to the browser.
  useEffect(() => {
    saveTrips(trips);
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

  return (
    <>
      <HeatMap trips={trips} />
      <aside className="panel">
        <AddTripForm onAdd={addTrip} />
        <TripList trips={trips} onRemove={removeTrip} />
      </aside>
    </>
  );
}
