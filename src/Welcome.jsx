import { useState } from 'react';
import PlaceSearch from './PlaceSearch';

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

// The pop-up asking for birth month/year and hometown.
// Shown on your first visit, and again whenever you press the ⚙ button.
//
// Props:
//   profile  - what's saved already (to pre-fill the boxes), or null
//   onSave   - called with the new profile
//   onClose  - called when you press Skip / Cancel
export default function Welcome({ profile, onSave, onClose }) {
  const isFirstVisit = profile === null;
  // "??" means "use the right-hand value if the left one is missing".
  const [month, setMonth] = useState(String(profile?.birthMonth ?? ''));
  const [year, setYear] = useState(String(profile?.birthYear ?? ''));
  const [hometown, setHometown] = useState(profile?.hometown ?? null);
  const [changingHometown, setChangingHometown] = useState(!profile?.hometown);

  // Check the date makes sense: a real year, and not in the future.
  const now = new Date();
  const yearNumber = Number(year);
  const yearOk = /^\d{4}$/.test(year) && yearNumber >= 1900 && yearNumber <= now.getFullYear();
  const notFuture =
    yearNumber < now.getFullYear() || Number(month) <= now.getMonth() + 1; // getMonth() counts from 0
  const dateOk = month !== '' && yearOk && notFuture;
  const canSave = dateOk && hometown;

  function handleSave(event) {
    event.preventDefault();
    if (!canSave) return;
    onSave({
      birthMonth: Number(month),
      birthYear: yearNumber,
      // Keep only what we need from the search result.
      hometown: {
        name: hometown.name,
        label: hometown.label,
        lat: hometown.lat,
        lng: hometown.lng,
        countryCode: hometown.countryCode,
      },
    });
  }

  return (
    // The dark see-through backdrop covering the map.
    <div className="welcome-overlay">
      {/* role="dialog" tells screen readers this is a pop-up */}
      <div className="welcome-card panel" role="dialog" aria-labelledby="welcome-title">
        <h2 id="welcome-title">{isFirstVisit ? "Welcome to Where I've Been" : 'Your details'}</h2>
        <p className="welcome-intro">
          Two quick questions so we can work out your travel stats, like how much of your life
          you've spent abroad. Your answers are saved only in this browser.
        </p>

        <p className="question">When were you born?</p>
        <div className="birth-row">
          <label className="visually-hidden" htmlFor="birth-month">
            Birth month
          </label>
          <select id="birth-month" value={month} onChange={(e) => setMonth(e.target.value)}>
            <option value="">Month</option>
            {MONTHS.map((name, i) => (
              // Months are saved as 1-12, so January = 1.
              <option key={name} value={i + 1}>
                {name}
              </option>
            ))}
          </select>
          <label className="visually-hidden" htmlFor="birth-year">
            Birth year
          </label>
          <input
            id="birth-year"
            type="number"
            inputMode="numeric"
            placeholder="Year"
            min="1900"
            max={now.getFullYear()}
            value={year}
            onChange={(e) => setYear(e.target.value)}
          />
        </div>
        {year.length === 4 && month !== '' && !dateOk && (
          <p className="form-error">Please check the month and year.</p>
        )}

        <p className="question">Where's home?</p>
        {changingHometown ? (
          <PlaceSearch
            inputId="hometown"
            placeholder="Your hometown"
            onSelect={setHometown}
          />
        ) : (
          <p className="current-hometown">
            {hometown.name}{' '}
            <button type="button" className="stat-link" onClick={() => setChangingHometown(true)}>
              Change
            </button>
          </p>
        )}
        {hometown && !hometown.countryCode && (
          <p className="form-error">
            We couldn't tell which country that is. Try picking a town or city.
          </p>
        )}

        <div className="welcome-buttons">
          <button type="button" onClick={onClose}>
            {isFirstVisit ? 'Skip for now' : 'Cancel'}
          </button>
          <button
            type="button"
            className="primary"
            disabled={!canSave || !hometown?.countryCode}
            onClick={handleSave}
          >
            Save
          </button>
        </div>
      </div>
    </div>
  );
}
