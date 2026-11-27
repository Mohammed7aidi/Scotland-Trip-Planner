import { useId, useState } from 'react';
import Field from './Field.jsx';
import { centsToInput, parseDollars } from '../lib/money.js';
import { dayDate, formatShortDate, parseLocalDate, weekdayName } from '../lib/dates.js';

export default function TripOverview({ trip, dispatch, nameError, clearNameError, nameInputRef, isEmpty, onLoadSample }) {
  const uid = useId();
  // The limit box keeps its own text so the user can type freely ("10,0" mid-edit)
  // and we only update the trip when the text is a valid amount.
  const [limitText, setLimitText] = useState(centsToInput(trip.spendingLimitCents));
  const [limitError, setLimitError] = useState('');

  function onLimitChange(e) {
    const text = e.target.value;
    setLimitText(text);
    const cents = parseDollars(text);
    if (cents === null) {
      setLimitError('Enter a dollar amount, like 10000 or 9500.50.');
    } else if (cents > 100_000_000) {
      setLimitError('That limit is over $1,000,000. Try a smaller number.');
    } else {
      setLimitError('');
      dispatch({ type: 'SET_FIELD', field: 'spendingLimitCents', value: cents });
    }
  }

  const start = parseLocalDate(trip.startDate);
  const notThursday = start && start.getDay() !== 4;
  const end = start ? dayDate(trip.startDate, 2) : null;

  return (
    <section className="card area-overview" aria-labelledby={`${uid}-h`}>
      <div className="card-head">
        <h1 id={`${uid}-h`}>Trip overview</h1>
        <p className="card-sub">A 72-hour castle weekend, Thursday to Saturday.</p>
      </div>

      {isEmpty && (
        <div className="empty-hero">
          <p>
            <strong>Start from scratch</strong> by naming your trip below, or load the sample castle weekend to see a
            full plan.
          </p>
          <button type="button" className="btn btn-secondary" onClick={onLoadSample}>
            Load sample trip
          </button>
        </div>
      )}

      <div className="overview-grid">
        <Field id={`${uid}-name`} label="Trip name" error={nameError} className="span-2">
          {(p) => (
            <input
              {...p}
              ref={nameInputRef}
              type="text"
              maxLength={80}
              placeholder="e.g., Highlands Castle Weekend"
              value={trip.name}
              onChange={(e) => {
                dispatch({ type: 'SET_FIELD', field: 'name', value: e.target.value });
                if (e.target.value.trim()) clearNameError();
              }}
            />
          )}
        </Field>

        <Field id={`${uid}-limit`} label="Spending limit (USD)" error={limitError} hint="Defaults to $10,000.">
          {(p) => (
            <div className="input-prefix">
              <span aria-hidden="true">$</span>
              <input {...p} type="text" inputMode="decimal" value={limitText} onChange={onLimitChange} />
            </div>
          )}
        </Field>

        <Field
          id={`${uid}-start`}
          label="Thursday start date (optional)"
          hint={
            start && !notThursday
              ? `${formatShortDate(start)} – ${formatShortDate(end)}. Used for day labels and the forecast.`
              : 'Adds real dates and a live forecast for each day.'
          }
          error={notThursday ? `That's a ${weekdayName(start)}. This planner runs Thursday–Saturday, so pick a Thursday.` : ''}
        >
          {(p) => (
            <input
              {...p}
              type="date"
              value={trip.startDate}
              onChange={(e) => dispatch({ type: 'SET_FIELD', field: 'startDate', value: e.target.value })}
            />
          )}
        </Field>
      </div>
    </section>
  );
}
