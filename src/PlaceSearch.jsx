import { useState } from 'react';
import { searchPlaces } from './geocode';

// A reusable "type a place, press Search, pick the right match" box.
// Used by both the Add-a-trip form and the welcome screen.
//
// Props (the settings a parent component passes in):
//   inputId     - a unique id, so the hidden label is linked to the box
//   placeholder - grey hint text inside the box
//   onSelect    - a function we call with the chosen place (or null)
//
// To clear it, the parent changes its "key" prop: React then throws this
// component away and makes a fresh, empty one.
export default function PlaceSearch({ inputId, placeholder, onSelect }) {
  // useState = a value React remembers between redraws. Changing it redraws.
  const [query, setQuery] = useState(''); // what's typed in the box
  const [results, setResults] = useState([]); // search matches
  const [selectedId, setSelectedId] = useState(null); // the match you picked
  const [searching, setSearching] = useState(false);
  const [error, setError] = useState('');

  function choose(place) {
    setSelectedId(place?.id ?? null);
    onSelect(place);
  }

  async function handleSearch(event) {
    event.preventDefault(); // stop the browser's default "reload the page on submit"
    const text = query.trim();
    if (!text || searching) return;

    setSearching(true);
    setError('');
    setResults([]);
    choose(null);
    try {
      const matches = await searchPlaces(text);
      setResults(matches);
      if (matches.length === 0) setError('No places found. Try a different spelling.');
      if (matches.length === 1) choose(matches[0]); // only one option? pick it for you
    } catch {
      setError('Search failed. Check your internet connection and try again.');
    } finally {
      setSearching(false); // "finally" runs whether it worked or not
    }
  }

  return (
    <>
      <form onSubmit={handleSearch} className="search-row">
        <label className="visually-hidden" htmlFor={inputId}>
          {placeholder}
        </label>
        <input
          id={inputId}
          type="text"
          placeholder={placeholder}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <button type="submit" disabled={searching || !query.trim()}>
          {searching ? 'Searching…' : 'Search'}
        </button>
      </form>

      {error && <p className="form-error">{error}</p>}

      {/* Pick the right match (there's more than one "London"!) */}
      {results.length > 0 && (
        <ul className="results">
          {results.map((r) => (
            <li key={r.id}>
              <button
                type="button"
                className={selectedId === r.id ? 'result selected' : 'result'}
                onClick={() => choose(r)}
              >
                <span className="result-name">{r.name}</span>
                <span className="result-label">{r.label}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
