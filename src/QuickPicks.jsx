import { useState } from 'react';
import DurationPicker from './DurationPicker';
import { POPULAR_CITIES, SAME_PLACE_KM, distanceKm } from './places';
import { durationLabel } from './duration';

// The grid of popular city buttons. Tap one, then tap how long.
//
// Props:
//   trips     - your saved trips (to show ✓ on cities you've added)
//   hometown  - your hometown, or null
//   onSetDays - called with (city, days) to add a city or change its time
//   onRemove  - called with a trip's id to remove it
export default function QuickPicks({ trips, hometown, onSetDays, onRemove }) {
  // Which city's duration buttons are open (its id), or null for none.
  const [openId, setOpenId] = useState(null);

  // Leave out your hometown (you live there; it's not a trip), then put
  // the cities nearest to home first, since you've most likely been to those.
  let cities = POPULAR_CITIES;
  if (hometown) {
    cities = cities
      .filter((city) => distanceKm(city, hometown) >= SAME_PLACE_KM)
      // filter() made a new list, so sort() can safely reorder it: nearest first.
      .sort((a, b) => distanceKm(a, hometown) - distanceKm(b, hometown));
  }

  // Is this city already one of your trips? (Same place = within SAME_PLACE_KM.)
  const tripFor = (city) => trips.find((t) => distanceKm(t, city) < SAME_PLACE_KM);

  return (
    <ul className="city-grid">
      {cities.map((city) => {
        const trip = tripFor(city);
        const isOpen = openId === city.id;
        let className = 'city';
        if (trip) className += ' added';
        if (isOpen) className += ' open';

        return [
          <li key={city.id}>
            <button
              type="button"
              className={className}
              // Tapping an open city closes it again.
              onClick={() => setOpenId(isOpen ? null : city.id)}
              aria-expanded={isOpen}
            >
              <span className="city-name">{city.name}</span>
              {trip && <span className="city-days">✓ {durationLabel(trip.days)}</span>}
            </button>
          </li>,

          // The duration buttons appear on a full-width row just below the
          // city you tapped (see .city-grid and .picker-row in index.css).
          isOpen && (
            <li key={city.id + '-picker'} className="picker-row">
              <DurationPicker
                question={`How long were you in ${city.name}?`}
                currentDays={trip?.days ?? null}
                onPick={(days) => {
                  onSetDays(city, days);
                  setOpenId(null);
                }}
                onRemove={
                  trip
                    ? () => {
                        onRemove(trip.id);
                        setOpenId(null);
                      }
                    : undefined
                }
                onClose={() => setOpenId(null)}
              />
            </li>
          ),
        ];
      })}
    </ul>
  );
}
