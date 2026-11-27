// All saving goes through this file. Trips live in the browser's
// localStorage, so they stay on this browser + device only.
// Every call is wrapped in try/catch: if storage is blocked, full or
// corrupted, the app keeps working and shows a message instead of crashing.

const STORAGE_KEY = 'scotlandPlanner.v1';
const SCHEMA_VERSION = 1;

function isValidTrip(t) {
  return t && typeof t.id === 'string' && Array.isArray(t.activities) && Array.isArray(t.expenses);
}

function byNewestFirst(a, b) {
  return (b.updatedAt || '').localeCompare(a.updatedAt || '');
}

export function loadTrips() {
  let raw;
  try {
    raw = window.localStorage.getItem(STORAGE_KEY);
  } catch {
    return { trips: [], error: "Saving isn't available in this browser (storage is blocked). You can still plan, but trips won't be kept." };
  }
  if (!raw) return { trips: [], error: null };

  try {
    const data = JSON.parse(raw);
    if (data?.version !== SCHEMA_VERSION || !Array.isArray(data.trips)) {
      return { trips: [], error: 'Saved data was in an unexpected format, so your library starts empty.' };
    }
    const trips = data.trips
      .filter(isValidTrip)
      .map((t) => ({ packing: [], startDate: '', ...t }))
      .sort(byNewestFirst);
    return { trips, error: null };
  } catch {
    return { trips: [], error: 'Saved data was damaged, so your library starts empty.' };
  }
}

export function saveTrips(trips) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ version: SCHEMA_VERSION, trips }));
    return { ok: true };
  } catch (err) {
    const full = err && (err.name === 'QuotaExceededError' || err.code === 22);
    return {
      ok: false,
      error: full ? 'Browser storage is full. Delete an old trip and try again.' : "Saving isn't available in this browser.",
    };
  }
}
