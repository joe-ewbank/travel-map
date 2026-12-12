import { useState } from 'react';
import PlaceSearch from './PlaceSearch';
import PlacesPicker from './PlacesPicker';

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

// The pop-up. On your first visit it has two steps:
//   Step 1: birth month/year and hometown
//   Step 2: tap the places you've been
// The ⚙ button opens it again, but only step 1 (to edit your details).
//
// Props:
//   isFirstVisit - true = show both steps
//   profile      - what's saved already (to pre-fill the boxes), or null
//   onSave       - called with the new profile
//   onSkip       - called when you press "Skip for now"
//   onClose      - called when the pop-up should disappear
//   trips, onSetDays, onAdd, onRemove - passed on to the places picker in step 2
export default function Welcome({
  isFirstVisit,
  profile,
  onSave,
  onSkip,
  onClose,
  trips,
  onSetDays,
  onAdd,
  onRemove,
}) {
  const [step, setStep] = useState(1);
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

  // Step 1 finished: first visit goes on to step 2, otherwise we're done.
  function nextStep() {
    if (isFirstVisit) setStep(2);
    else onClose();
  }

  function handleSkip() {
    if (isFirstVisit) {
      onSkip();
      setStep(2);
    } else {
      onClose(); // the button says "Cancel" here
    }
  }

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
    nextStep();
  }

  // STEP 2: the places picker.
  if (step === 2) {
    return (
      <div className="welcome-overlay">
        <div className="welcome-card wide panel" role="dialog" aria-label="Where have you been?">
          <p className="step-label">Step 2 of 2</p>
          <PlacesPicker
            trips={trips}
            hometown={profile?.hometown ?? hometown}
            onSetDays={onSetDays}
            onAdd={onAdd}
            onRemove={onRemove}
          />
          <div className="welcome-buttons">
            <button type="button" className="primary" onClick={onClose}>
              {trips.length === 0
                ? 'Done'
                : `Show my map (${trips.length} ${trips.length === 1 ? 'place' : 'places'})`}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    // The dark see-through backdrop covering the map.
    <div className="welcome-overlay">
      {/* role="dialog" tells screen readers this is a pop-up */}
      <div className="welcome-card panel" role="dialog" aria-labelledby="welcome-title">
        {isFirstVisit && <p className="step-label">Step 1 of 2</p>}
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
          <button type="button" onClick={handleSkip}>
            {isFirstVisit ? 'Skip for now' : 'Cancel'}
          </button>
          <button
            type="button"
            className="primary"
            disabled={!canSave || !hometown?.countryCode}
            onClick={handleSave}
          >
            {isFirstVisit ? 'Next' : 'Save'}
          </button>
        </div>
      </div>
    </div>
  );
}
