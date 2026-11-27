# Scotland Weekend Planner

CGS3853 Web Systems for IT · Final project · Mohammad Zaidi

I took my earlier static HTML/CSS page for a 72-hour Scottish castle weekend and rebuilt it as an interactive React planner:

- **Trip overview:** editable trip name, spending limit (defaults to $10,000) and an optional Thursday start date
- **Itinerary editor:** add, edit and remove activities for Thursday, Friday and Saturday; each day sorts itself by time
- **Expenses and live budget:** totals, remaining money and a breakdown by category update on every change, with an over-budget warning
- **Live weather:** the Open-Meteo API (free, no key) gives a forecast for each day's first stop
- **Packing checklist:** check items off, add your own, remove them
- **Saved trips:** save, reopen, duplicate and delete trips in the browser's localStorage, with a warning before unsaved changes are discarded
- **Responsive and accessible:** phone layout, labeled inputs, error messages linked to their fields, keyboard-friendly tabs and dialog


## Code map (to help you explain your code)

| `src/App.jsx` | Holds the app together: the trip reducer, the saved-trips list, Save, the unsaved-changes guard, the Ctrl/Cmd+S shortcut and the warning before you close the tab |
| `src/state/tripReducer.js` | The reducer. Every edit is an action (`ADD_EXPENSE`, `UPDATE_ACTIVITY` and so on). `getBudget()` calculates the totals from the expenses; they are never stored |
| `src/state/constants.js` | The days, activity categories and expense categories |
| `src/lib/storage.js` | Loads and saves trips in localStorage under a versioned key, with try/catch around every call |
| `src/lib/money.js` | Money is stored in whole cents. These functions convert typed text to cents and cents to "$1,250" |
| `src/lib/weather.js` | Open-Meteo: town → coordinates (geocoding API), then coordinates → forecast. Also maps weather codes to labels |
| `src/lib/dates.js` | Works out a real date for each day from the start date, and formats times |
| `src/data/sampleTrip.js` | The demo trip (same $8,000 / $10,000 as the original page) |
| `src/components/TripOverview.jsx` | Name, limit and start date, with validation |
| `src/components/ItineraryEditor.jsx` + `ActivityForm.jsx` | Day tabs (arrow keys work), the time-sorted list, and the add/edit form |
| `src/components/ExpenseEditor.jsx` + `ExpenseForm.jsx` | The expense table, inline editing and the add form |
| `src/components/BudgetSummary.jsx` | Planned / limit / remaining, the meter, the over-budget alert and the category bars |
| `src/components/WeatherPanel.jsx` | Finds each day's first town and fetches all towns in parallel with `Promise.allSettled` |
| `src/components/PackingList.jsx` | The checklist |
| `src/components/TripLibrary.jsx` | The "My trips" dialog (native `<dialog>`): open, duplicate, delete with confirmation |
| `src/components/Field.jsx` | A labeled input with a hint and an error linked by `aria-describedby` |
| `src/styles.css` | All styling, including the phone layout (the expense table becomes cards under 640px) |
