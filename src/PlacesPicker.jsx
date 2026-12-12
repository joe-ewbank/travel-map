import { useState } from 'react';
import QuickPicks from './QuickPicks';
import AddTripForm from './AddTripForm';

// "Where have you been?": the city grid, plus a "Somewhere else?" button
// that opens the search. Used in the side panel and the welcome screen.
export default function PlacesPicker({ trips, hometown, onSetDays, onAdd, onRemove }) {
  const [searchOpen, setSearchOpen] = useState(false);

  return (
    <div className="places-picker">
      <h2>Where have you been?</h2>
      <p className="hint">Tap a city, then roughly how long you were there.</p>

      <QuickPicks trips={trips} hometown={hometown} onSetDays={onSetDays} onRemove={onRemove} />

      <button
        type="button"
        className="somewhere-else"
        onClick={() => setSearchOpen((open) => !open)}
        aria-expanded={searchOpen}
      >
        {searchOpen ? '− Close search' : '+ Somewhere else? Search'}
      </button>
      {searchOpen && <AddTripForm onAdd={onAdd} />}
    </div>
  );
}
