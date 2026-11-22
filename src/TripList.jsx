import { formatDuration } from './duration';

// Shows every trip, longest first, each with a delete (×) button.
export default function TripList({ trips, onRemove }) {
  if (trips.length === 0) {
    return <p className="empty">No trips yet. Add one above!</p>;
  }

  // [...trips] makes a copy before sorting, because sort() changes the array
  // it's given, and we must never change React state directly.
  const sorted = [...trips].sort((a, b) => b.days - a.days);

  return (
    <div className="trip-list">
      <h2>Your trips</h2>
      <ul>
        {sorted.map((trip) => (
          // "key" helps React keep track of which row is which when the list changes.
          <li key={trip.id}>
            <span className="trip-name">{trip.name}</span>
            <span className="trip-duration">{formatDuration(trip.days)}</span>
            <button
              type="button"
              className="remove"
              onClick={() => onRemove(trip.id)}
              aria-label={`Remove ${trip.name}`}
              title="Remove"
            >
              ×
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
