import { continentFor } from './countries';

const MS_PER_DAY = 24 * 60 * 60 * 1000; // milliseconds in a day

// Works out the numbers for the stats bar from your trips and profile.
export function computeStats(trips, profile) {
  // A Set is a list that ignores duplicates: adding "FR" twice keeps one "FR".
  const countries = new Set();
  const continents = new Set();
  for (const trip of trips) {
    if (!trip.countryCode) continue; // country not known (yet)
    countries.add(trip.countryCode);
    const continent = continentFor(trip.countryCode);
    if (continent) continents.add(continent);
  }

  // Trips whose country we're still looking up in the background.
  const pending = trips.filter((t) => t.countryCode === undefined).length;

  // % of life abroad needs both a birth date and a home country.
  let percentAbroad = null; // null = "can't work it out"
  const homeCountry = profile?.hometown?.countryCode;
  if (profile?.birthYear && homeCountry) {
    // We only know the month, so assume the middle of it (the 15th).
    // Months in JavaScript dates count from 0, hence "- 1".
    const born = new Date(profile.birthYear, profile.birthMonth - 1, 15);
    const daysAlive = (Date.now() - born.getTime()) / MS_PER_DAY;
    const daysAbroad = trips
      .filter((t) => t.countryCode && t.countryCode !== homeCountry)
      .reduce((total, t) => total + t.days, 0); // add up all the days
    if (daysAlive > 0) {
      percentAbroad = Math.min(100, (daysAbroad / daysAlive) * 100);
    }
  }

  return { countries: [...countries], continents: [...continents], pending, percentAbroad };
}
