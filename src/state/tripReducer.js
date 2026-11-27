// The trip being edited ("draft") is managed by one reducer.
// Every edit is an action, e.g. { type: 'ADD_EXPENSE', expense }.
// Totals and "over budget" are NOT stored here; they're calculated from
// the expenses on every render, so they can never get out of sync.

import { newId } from '../lib/id.js';
import { DEFAULT_LIMIT_CENTS } from './constants.js';

export function createBlankTrip() {
  const now = new Date().toISOString();
  return {
    id: newId(),
    name: '',
    spendingLimitCents: DEFAULT_LIMIT_CENTS,
    startDate: '',
    activities: [],
    expenses: [],
    packing: [],
    createdAt: now,
    updatedAt: now,
  };
}

const touch = (trip) => ({ ...trip, updatedAt: new Date().toISOString() });
const replaceById = (list, item) => list.map((x) => (x.id === item.id ? item : x));
const removeById = (list, id) => list.filter((x) => x.id !== id);

export function tripReducer(trip, action) {
  switch (action.type) {
    case 'LOAD_TRIP':
      return action.trip;

    case 'SET_FIELD': // name, spendingLimitCents, startDate
      return touch({ ...trip, [action.field]: action.value });

    case 'ADD_ACTIVITY':
      return touch({ ...trip, activities: [...trip.activities, action.activity] });
    case 'UPDATE_ACTIVITY':
      return touch({ ...trip, activities: replaceById(trip.activities, action.activity) });
    case 'REMOVE_ACTIVITY':
      return touch({ ...trip, activities: removeById(trip.activities, action.id) });

    case 'ADD_EXPENSE':
      return touch({ ...trip, expenses: [...trip.expenses, action.expense] });
    case 'UPDATE_EXPENSE':
      return touch({ ...trip, expenses: replaceById(trip.expenses, action.expense) });
    case 'REMOVE_EXPENSE':
      return touch({ ...trip, expenses: removeById(trip.expenses, action.id) });

    case 'ADD_PACKING':
      return touch({ ...trip, packing: [...trip.packing, action.item] });
    case 'TOGGLE_PACKING':
      return touch({
        ...trip,
        packing: trip.packing.map((p) => (p.id === action.id ? { ...p, packed: !p.packed } : p)),
      });
    case 'REMOVE_PACKING':
      return touch({ ...trip, packing: removeById(trip.packing, action.id) });

    default:
      throw new Error(`Unknown action: ${action.type}`);
  }
}

// Calculated values (derived state).
export function getBudget(trip) {
  const byCategory = { lodging: 0, food: 0, activities: 0, shopping: 0 };
  for (const e of trip.expenses) byCategory[e.category] = (byCategory[e.category] || 0) + e.amountCents;
  const totalCents = Object.values(byCategory).reduce((a, b) => a + b, 0);
  const limit = trip.spendingLimitCents;
  return {
    byCategory,
    totalCents,
    remainingCents: limit - totalCents,
    isOver: totalCents > limit,
    percentUsed: limit > 0 ? totalCents / limit : totalCents > 0 ? 1 : 0,
  };
}

// Two versions of a trip are "the same" if everything but the timestamp matches.
export function sameTrip(a, b) {
  if (!a || !b) return false;
  const strip = ({ updatedAt, ...rest }) => rest;
  return JSON.stringify(strip(a)) === JSON.stringify(strip(b));
}

export function hasContent(trip) {
  return Boolean(
    trip.name.trim() ||
      trip.activities.length ||
      trip.expenses.length ||
      trip.packing.length ||
      trip.startDate ||
      trip.spendingLimitCents !== DEFAULT_LIMIT_CENTS
  );
}

export function duplicateTrip(trip) {
  const now = new Date().toISOString();
  const copy = structuredClone(trip);
  return {
    ...copy,
    id: newId(),
    name: `${trip.name} (copy)`,
    activities: copy.activities.map((a) => ({ ...a, id: newId() })),
    expenses: copy.expenses.map((e) => ({ ...e, id: newId() })),
    packing: copy.packing.map((p) => ({ ...p, id: newId() })),
    createdAt: now,
    updatedAt: now,
  };
}
