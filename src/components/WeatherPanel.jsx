import { useId, useState } from 'react';
import { DAYS } from '../state/constants.js';
import { dayDate, formatShortDate, toIsoDate } from '../lib/dates.js';
import { getTownWeather, townFromLocation, describeWeather, cToF } from '../lib/weather.js';

// Each day's weather town = the town of that day's first activity.
function townsByDay(trip) {
  return DAYS.map((d) => {
    const first = trip.activities
      .filter((a) => a.day === d.key)
      .sort((a, b) => a.time.localeCompare(b.time))
      .find((a) => townFromLocation(a.location));
    return { day: d, town: first ? townFromLocation(first.location) : '' };
  });
}

function Temp({ c }) {
  return (
    <>
      {cToF(c)}°F <span className="muted">({Math.round(c)}°C)</span>
    </>
  );
}

export default function WeatherPanel({ trip }) {
  const uid = useId();
  const [status, setStatus] = useState('idle'); // idle | loading | done | error
  const [results, setResults] = useState({});
  const [updatedAt, setUpdatedAt] = useState(null);

  const plan = townsByDay(trip);
  const towns = [...new Set(plan.map((p) => p.town).filter(Boolean))];

  async function checkWeather() {
    setStatus('loading');
    // Look up all towns at the same time; one failure doesn't stop the others.
    const settled = await Promise.allSettled(towns.map((t) => getTownWeather(t)));
    const next = {};
    settled.forEach((r, i) => {
      next[towns[i].toLowerCase()] = r.status === 'fulfilled' ? r.value : { town: towns[i], failed: true };
    });
    setResults(next);
    setUpdatedAt(new Date());
    setStatus(settled.every((r) => r.status === 'rejected') ? 'error' : 'done');
  }

  return (
    <section className="card area-weather" aria-labelledby={`${uid}-h`} aria-busy={status === 'loading'}>
      <div className="card-head row">
        <div>
          <h2 id={`${uid}-h`}>Live weather</h2>
          <p className="card-sub">Pulled from the Open-Meteo API for each day's first stop.</p>
        </div>
        <button type="button" className="btn btn-secondary" onClick={checkWeather} disabled={towns.length === 0 || status === 'loading'}>
          {status === 'loading' ? 'Checking…' : status === 'idle' ? 'Check weather' : 'Refresh'}
        </button>
      </div>

      {towns.length === 0 && (
        <div className="empty">
          <p>Add an activity with a location (like "Castlehill, Edinburgh") to check the weather.</p>
        </div>
      )}

      {status === 'error' && (
        <p className="alert alert-danger" role="alert">
          Couldn't reach the weather service. Check your connection and try again.
        </p>
      )}

      {towns.length > 0 && (
        <ul className="weather-grid" aria-live="polite">
          {plan.map(({ day, town }) => {
            const date = dayDate(trip.startDate, day.offset);
            const r = town ? results[town.toLowerCase()] : null;
            let body;
            if (!town) body = <p className="muted small">No location planned for this day.</p>;
            else if (!r) body = <p className="muted small">{status === 'loading' ? 'Loading…' : 'Press “Check weather”.'}</p>;
            else if (r.failed) body = <p className="small text-danger">Couldn't load weather for {town}.</p>;
            else if (r.notFound) body = <p className="small text-danger">Couldn't find “{town}” on the map. Try “Place, Town”.</p>;
            else {
              const daily = r.forecast.daily;
              const idx = date ? daily.time.indexOf(toIsoDate(date)) : -1;
              if (idx >= 0) {
                const w = describeWeather(daily.weather_code[idx]);
                body = (
                  <>
                    <p className="wx-main">
                      <span className="wx-icon" aria-hidden="true">{w.icon}</span>
                      {w.label}
                    </p>
                    <p className="small">
                      High <Temp c={daily.temperature_2m_max[idx]} /> · Low <Temp c={daily.temperature_2m_min[idx]} />
                    </p>
                    <p className="small">Rain chance {daily.precipitation_probability_max[idx] ?? '–'}%</p>
                    <p className="wx-tag">Forecast for {formatShortDate(date)}</p>
                  </>
                );
              } else {
                const cur = r.forecast.current;
                const w = describeWeather(cur.weather_code);
                body = (
                  <>
                    <p className="wx-main">
                      <span className="wx-icon" aria-hidden="true">{w.icon}</span>
                      {w.label}
                    </p>
                    <p className="small">
                      Now <Temp c={cur.temperature_2m} /> · Wind {Math.round(cur.wind_speed_10m)} mph
                    </p>
                    <p className="wx-tag">
                      {date ? 'Beyond the 16-day forecast, showing current conditions' : 'Current conditions. Add a start date for a forecast'}
                    </p>
                  </>
                );
              }
            }
            return (
              <li key={day.key} className="wx-card">
                <p className="wx-day">
                  {day.label}
                  {date && <span className="muted"> · {formatShortDate(date)}</span>}
                </p>
                <p className="wx-town">{r?.place ? `${r.place.name}${r.place.region ? `, ${r.place.region}` : ''}` : town || '—'}</p>
                {body}
              </li>
            );
          })}
        </ul>
      )}

      {updatedAt && status !== 'loading' && (
        <p className="muted small wx-updated">
          Updated {updatedAt.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })} · Data: Open-Meteo.com
        </p>
      )}
    </section>
  );
}
