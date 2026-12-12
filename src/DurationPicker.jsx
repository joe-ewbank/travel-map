import { useState } from 'react';
import { DURATION_PRESETS, parseWhole, toDays } from './duration';

// A row of quick buttons ("1 week", "1 month"...) plus "Other…" for an
// exact time. Used by the city grid and the search form.
//
// Props:
//   question    - the text above the buttons
//   currentDays - the time already saved for this place (highlights a button), or null
//   onPick      - called with the number of days chosen
//   onRemove    - optional: shows a "Remove" button
//   onClose     - optional: shows a "Close" button
export default function DurationPicker({ question, currentDays, onPick, onRemove, onClose }) {
  const [showExact, setShowExact] = useState(false);
  const [exact, setExact] = useState({ years: '', months: '', days: '' });

  const parsed = {
    years: parseWhole(exact.years),
    months: parseWhole(exact.months),
    days: parseWhole(exact.days),
  };
  const allWhole = Object.values(parsed).every(Number.isInteger);
  const exactDays = allWhole ? toDays(parsed) : 0;

  function handleExact(event) {
    event.preventDefault();
    if (allWhole && exactDays >= 1) onPick(exactDays);
  }

  // One handler for all three number boxes; "field" says which one changed.
  const updateExact = (field) => (event) =>
    setExact((prev) => ({ ...prev, [field]: event.target.value }));

  return (
    <div className="duration-picker">
      <p className="question">{question}</p>
      <div className="chips">
        {DURATION_PRESETS.map((preset) => (
          <button
            key={preset.label}
            type="button"
            className={currentDays === preset.days ? 'chip selected' : 'chip'}
            onClick={() => onPick(preset.days)}
          >
            {preset.label}
          </button>
        ))}
        <button
          type="button"
          className={showExact ? 'chip selected' : 'chip'}
          onClick={() => setShowExact((open) => !open)}
        >
          Other…
        </button>
      </div>

      {/* The exact years / months / days boxes, only if "Other…" is pressed */}
      {showExact && (
        <form onSubmit={handleExact} className="exact-duration">
          <div className="duration-row">
            {['years', 'months', 'days'].map((field) => (
              <label key={field}>
                <input
                  type="number"
                  min="0"
                  step="1"
                  inputMode="numeric"
                  placeholder="0"
                  value={exact[field]}
                  onChange={updateExact(field)}
                />
                <span>{field}</span>
              </label>
            ))}
          </div>
          {!allWhole && <p className="form-error">Please use whole numbers (0, 1, 2…).</p>}
          <button type="submit" className="primary" disabled={!allWhole || exactDays < 1}>
            Save{exactDays >= 1 ? ` (${exactDays} days)` : ''}
          </button>
        </form>
      )}

      {(onRemove || onClose) && (
        <div className="picker-footer">
          {onRemove && (
            <button type="button" className="text-button danger" onClick={onRemove}>
              Remove
            </button>
          )}
          {onClose && (
            <button type="button" className="text-button" onClick={onClose}>
              Close
            </button>
          )}
        </div>
      )}
    </div>
  );
}
