import { computeStats } from './stats';
import { CONTINENT_COUNT, countryName } from './countries';

// The row of numbers at the top of the screen.
export default function StatsBar({ trips, profile, onEditProfile }) {
  const { countries, continents, pending, percentAbroad } = computeStats(trips, profile);

  // Hover text listing the names, e.g. "Argentina, France, Japan".
  const countryList = countries.map(countryName).sort().join(', ');

  return (
    <div className="stats-bar">
      <div className="stat">
        {percentAbroad === null ? (
          // Missing birth date or hometown: offer to add them instead.
          <button type="button" className="stat-link" onClick={onEditProfile}>
            Add your birth date &amp; hometown
          </button>
        ) : (
          <span className="stat-value">
            {/* toFixed(1) = show one decimal place, e.g. 4.3 */}
            {percentAbroad.toFixed(1)}%
          </span>
        )}
        <span className="stat-label">of life abroad</span>
      </div>

      <div className="stat" title={countryList || undefined}>
        <span className="stat-value">{countries.length}</span>
        <span className="stat-label">{countries.length === 1 ? 'country' : 'countries'}</span>
      </div>

      <div className="stat" title={continents.join(', ') || undefined}>
        <span className="stat-value">
          {continents.length}
          <small>/{CONTINENT_COUNT}</small>
        </span>
        <span className="stat-label">continents</span>
      </div>

      {pending > 0 && <span className="stat-pending">Updating…</span>}

      <button
        type="button"
        className="settings-button"
        onClick={onEditProfile}
        aria-label="Edit your birth date and hometown"
        title="Edit your birth date and hometown"
      >
        ⚙
      </button>
    </div>
  );
}
