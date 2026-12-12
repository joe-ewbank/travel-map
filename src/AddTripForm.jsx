import { useState } from 'react';
import PlaceSearch from './PlaceSearch';
import { toDays } from './duration';

// Turns what's typed in a number box into a whole number.
// Empty box = 0. Anything that isn't a whole number >= 0 gives NaN ("not a number").
function parseWhole(text) {
  if (text.trim() === '') return 0;
  return /^\d+$/.test(text.trim()) ? Number(text) : NaN;
}

export default function AddTripForm({ onAdd }) {
  const [selected, setSelected] = useState(null); // the place picked in the search
  const [duration, setDuration] = useState({ years: '', months: '', days: '' });
  // Changing this number gives PlaceSearch a new "key", which resets it to empty.
  const [searchKey, setSearchKey] = useState(0);

  const parsed = {
    years: parseWhole(duration.years),
    months: parseWhole(duration.months),
    days: parseWhole(duration.days),
  };
  const allWhole = Object.values(parsed).every(Number.isInteger);
  const totalDays = allWhole ? toDays(parsed) : 0;
  const canAdd = selected && allWhole && totalDays >= 1;

  function handleAdd(event) {
    event.preventDefault();
    if (!canAdd) return;
    onAdd({
      id: selected.id,
      name: selected.name,
      lat: selected.lat,
      lng: selected.lng,
      countryCode: selected.countryCode,
      days: totalDays,
    });
    // Clear the form, ready for the next trip.
    setSelected(null);
    setDuration({ years: '', months: '', days: '' });
    setSearchKey((k) => k + 1);
  }

  // One handler for all three number boxes; "field" says which one changed.
  const updateDuration = (field) => (event) =>
    setDuration((prev) => ({ ...prev, [field]: event.target.value }));

  return (
    <div className="add-trip">
      <h2>Add a trip</h2>

      {/* Step 1 + 2: find the city and pick the right match */}
      <PlaceSearch
        key={searchKey}
        inputId="city"
        placeholder="Which city did you go to?"
        onSelect={setSelected}
      />

      {/* Step 3: how long, then add */}
      {selected && (
        <form onSubmit={handleAdd}>
          <p className="question">How long were you in {selected.name}?</p>
          <div className="duration-row">
            {['years', 'months', 'days'].map((field) => (
              <label key={field}>
                <input
                  type="number"
                  min="0"
                  step="1"
                  inputMode="numeric"
                  placeholder="0"
                  value={duration[field]}
                  onChange={updateDuration(field)}
                />
                <span>{field}</span>
              </label>
            ))}
          </div>
          {!allWhole && <p className="form-error">Please use whole numbers (0, 1, 2…).</p>}
          <button type="submit" className="primary" disabled={!canAdd}>
            Add trip{canAdd ? ` (${totalDays} days)` : ''}
          </button>
        </form>
      )}
    </div>
  );
}
