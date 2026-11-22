import { useState } from 'react';
import { searchPlaces } from './geocode';
import { toDays } from './duration';

// Turns what's typed in a number box into a whole number.
// Empty box = 0. Anything that isn't a whole number >= 0 gives NaN ("not a number").
function parseWhole(text) {
  if (text.trim() === '') return 0;
  return /^\d+$/.test(text.trim()) ? Number(text) : NaN;
}

export default function AddTripForm({ onAdd }) {
  // useState = a value React remembers between redraws. Changing it redraws the form.
  const [query, setQuery] = useState(''); // what's typed in the city box
  const [results, setResults] = useState([]); // search matches
  const [selected, setSelected] = useState(null); // the match you picked
  const [searching, setSearching] = useState(false);
  const [error, setError] = useState('');
  const [duration, setDuration] = useState({ years: '', months: '', days: '' });

  const parsed = {
    years: parseWhole(duration.years),
    months: parseWhole(duration.months),
    days: parseWhole(duration.days),
  };
  const allWhole = Object.values(parsed).every(Number.isInteger);
  const totalDays = allWhole ? toDays(parsed) : 0;
  const canAdd = selected && allWhole && totalDays >= 1;

  async function handleSearch(event) {
    event.preventDefault(); // stop the browser's default "reload the page on submit"
    const text = query.trim();
    if (!text || searching) return;

    setSearching(true);
    setError('');
    setResults([]);
    setSelected(null);
    try {
      const matches = await searchPlaces(text);
      setResults(matches);
      if (matches.length === 0) setError('No places found. Try a different spelling.');
      if (matches.length === 1) setSelected(matches[0]); // only one option? pick it for you
    } catch {
      setError('Search failed. Check your internet connection and try again.');
    } finally {
      setSearching(false); // "finally" runs whether it worked or not
    }
  }

  function handleAdd(event) {
    event.preventDefault();
    if (!canAdd) return;
    onAdd({
      id: selected.id,
      name: selected.name,
      lat: selected.lat,
      lng: selected.lng,
      days: totalDays,
    });
    // Clear the form, ready for the next trip.
    setQuery('');
    setResults([]);
    setSelected(null);
    setDuration({ years: '', months: '', days: '' });
  }

  // One handler for all three number boxes; "field" says which one changed.
  const updateDuration = (field) => (event) =>
    setDuration((prev) => ({ ...prev, [field]: event.target.value }));

  return (
    <div className="add-trip">
      <h2>Add a trip</h2>

      {/* Step 1: find the city */}
      <form onSubmit={handleSearch} className="search-row">
        <label className="visually-hidden" htmlFor="city">
          Which city did you go to?
        </label>
        <input
          id="city"
          type="text"
          placeholder="Which city did you go to?"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <button type="submit" disabled={searching || !query.trim()}>
          {searching ? 'Searching…' : 'Search'}
        </button>
      </form>

      {error && <p className="form-error">{error}</p>}

      {/* Step 2: pick the right match (there's more than one "London"!) */}
      {results.length > 0 && (
        <ul className="results">
          {results.map((r) => (
            <li key={r.id}>
              <button
                type="button"
                className={selected?.id === r.id ? 'result selected' : 'result'}
                onClick={() => setSelected(r)}
              >
                <span className="result-name">{r.name}</span>
                <span className="result-label">{r.label}</span>
              </button>
            </li>
          ))}
        </ul>
      )}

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
