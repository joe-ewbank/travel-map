import { useState } from 'react';
import PlaceSearch from './PlaceSearch';
import DurationPicker from './DurationPicker';

// "Somewhere else?": search for any place, then tap how long.
export default function AddTripForm({ onAdd }) {
  const [selected, setSelected] = useState(null); // the place picked in the search
  const [justAdded, setJustAdded] = useState(''); // name to show in "✓ Added ..."
  // Changing this number gives PlaceSearch a new "key", which resets it to empty.
  const [searchKey, setSearchKey] = useState(0);

  function handlePick(days) {
    onAdd({
      id: selected.id,
      name: selected.name,
      lat: selected.lat,
      lng: selected.lng,
      countryCode: selected.countryCode,
      days,
    });
    // Clear the form, ready for the next trip.
    setJustAdded(selected.name);
    setSelected(null);
    setSearchKey((k) => k + 1);
  }

  function handleSelect(place) {
    setSelected(place);
    if (place) setJustAdded('');
  }

  return (
    <div className="add-trip">
      {/* Step 1 + 2: find the place and pick the right match */}
      <PlaceSearch
        key={searchKey}
        inputId="city"
        placeholder="Search any city or town"
        onSelect={handleSelect}
      />

      {/* Step 3: how long */}
      {selected && (
        <DurationPicker question={`How long were you in ${selected.name}?`} onPick={handlePick} />
      )}

      {justAdded && <p className="added-message">✓ Added {justAdded}</p>}
    </div>
  );
}
