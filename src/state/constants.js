export const DAYS = [
  { key: 'thu', label: 'Thursday', short: 'Thu', offset: 0 },
  { key: 'fri', label: 'Friday', short: 'Fri', offset: 1 },
  { key: 'sat', label: 'Saturday', short: 'Sat', offset: 2 },
];

export const ACTIVITY_CATEGORIES = [
  { value: 'castle', label: 'Castle', icon: '🏰' },
  { value: 'sightseeing', label: 'Sightseeing', icon: '📸' },
  { value: 'dining', label: 'Dining', icon: '🍽️' },
  { value: 'transport', label: 'Transport', icon: '🚗' },
  { value: 'outdoors', label: 'Outdoors', icon: '🥾' },
  { value: 'other', label: 'Other', icon: '📌' },
];

// Same four categories as the original static budget table.
export const EXPENSE_CATEGORIES = [
  { value: 'lodging', label: 'Lodging' },
  { value: 'food', label: 'Food' },
  { value: 'activities', label: 'Activities' },
  { value: 'shopping', label: 'Shopping' },
];

export const DEFAULT_LIMIT_CENTS = 1_000_000; // $10,000

export const categoryLabel = (list, value) => list.find((c) => c.value === value)?.label ?? value;
