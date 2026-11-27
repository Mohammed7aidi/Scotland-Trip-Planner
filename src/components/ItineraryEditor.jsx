import { useId, useRef, useState } from 'react';
import ActivityForm from './ActivityForm.jsx';
import { DAYS, ACTIVITY_CATEGORIES } from '../state/constants.js';
import { dayDate, formatShortDate, formatTime } from '../lib/dates.js';
import { newId } from '../lib/id.js';

const mapsLink = (location) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${location}, Scotland`)}`;

export default function ItineraryEditor({ trip, dispatch }) {
  const uid = useId();
  const [activeDay, setActiveDay] = useState('thu');
  const [editingId, setEditingId] = useState(null);
  const [confirmId, setConfirmId] = useState(null);
  const tabRefs = useRef({});

  const day = DAYS.find((d) => d.key === activeDay);
  const date = dayDate(trip.startDate, day.offset);
  // Activities are always shown in time order, no matter the order they were added.
  const items = trip.activities.filter((a) => a.day === activeDay).sort((a, b) => a.time.localeCompare(b.time));

  // Arrow keys move between day tabs (standard tab pattern).
  function onTabKey(e, index) {
    const move = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (!move) return;
    const next = DAYS[(index + move + DAYS.length) % DAYS.length];
    setActiveDay(next.key);
    setEditingId(null);
    tabRefs.current[next.key]?.focus();
  }

  return (
    <section className="card area-itinerary" aria-labelledby={`${uid}-h`}>
      <div className="card-head">
        <h2 id={`${uid}-h`}>Itinerary</h2>
        <p className="card-sub">Add, edit and remove activities. Each day sorts itself by time.</p>
      </div>

      <div className="tabs" role="tablist" aria-label="Trip days">
        {DAYS.map((d, i) => {
          const count = trip.activities.filter((a) => a.day === d.key).length;
          const dd = dayDate(trip.startDate, d.offset);
          const selected = d.key === activeDay;
          return (
            <button
              key={d.key}
              ref={(el) => (tabRefs.current[d.key] = el)}
              type="button"
              role="tab"
              id={`${uid}-tab-${d.key}`}
              aria-selected={selected}
              aria-controls={`${uid}-panel`}
              tabIndex={selected ? 0 : -1}
              className="tab"
              onClick={() => {
                setActiveDay(d.key);
                setEditingId(null);
              }}
              onKeyDown={(e) => onTabKey(e, i)}
            >
              <span className="tab-day">{d.label}</span>
              <span className="tab-meta">
                {dd ? formatShortDate(dd) : `Day ${i + 1}`} · {count} {count === 1 ? "stop" : "stops"}
              </span>
            </button>
          );
        })}
      </div>

      <div id={`${uid}-panel`} role="tabpanel" aria-labelledby={`${uid}-tab-${activeDay}`} className="tab-panel">
        <h3 className="day-title">
          {day.label}
          {date && <span className="muted"> · {formatShortDate(date)}</span>}
        </h3>

        {items.length === 0 ? (
          <div className="empty">
            <p>Nothing planned for {day.label} yet. Add your first activity below.</p>
          </div>
        ) : (
          <ol className="timeline">
            {items.map((a) => {
              const cat = ACTIVITY_CATEGORIES.find((c) => c.value === a.category);
              if (editingId === a.id) {
                return (
                  <li key={a.id} className="timeline-item editing">
                    <ActivityForm
                      mode="edit"
                      initial={a}
                      submitLabel="Save changes"
                      onCancel={() => setEditingId(null)}
                      onSubmit={(v) => {
                        dispatch({ type: 'UPDATE_ACTIVITY', activity: { ...a, ...v } });
                        setEditingId(null);
                      }}
                    />
                  </li>
                );
              }
              return (
                <li key={a.id} className="timeline-item">
                  <time className="tl-time" dateTime={a.time}>
                    {formatTime(a.time)}
                  </time>
                  <div className="tl-body">
                    <p className="tl-name">{a.name}</p>
                    <p className="tl-loc">
                      <a href={mapsLink(a.location)} target="_blank" rel="noreferrer">
                        {a.location}
                        <span className="sr-only"> (opens map in new tab)</span>
                      </a>
                    </p>
                    <span className={`chip chip-${a.category}`}>
                      <span aria-hidden="true">{cat?.icon}</span> {cat?.label}
                    </span>
                  </div>
                  <div className="tl-actions">
                    {confirmId === a.id ? (
                      <>
                        <button
                          type="button"
                          className="btn btn-danger btn-sm"
                          onClick={() => {
                            dispatch({ type: 'REMOVE_ACTIVITY', id: a.id });
                            setConfirmId(null);
                          }}
                        >
                          Remove
                        </button>
                        <button type="button" className="btn btn-quiet btn-sm" onClick={() => setConfirmId(null)}>
                          Keep
                        </button>
                      </>
                    ) : (
                      <>
                        <button type="button" className="btn btn-quiet btn-sm" onClick={() => setEditingId(a.id)}>
                          Edit<span className="sr-only"> {a.name}</span>
                        </button>
                        <button type="button" className="btn btn-quiet btn-sm" onClick={() => setConfirmId(a.id)}>
                          Remove<span className="sr-only"> {a.name}</span>
                        </button>
                      </>
                    )}
                  </div>
                </li>
              );
            })}
          </ol>
        )}

        <div className="add-block">
          <h4 className="mini-head">Add to {day.label}</h4>
          <ActivityForm
            key={activeDay}
            submitLabel={`Add to ${day.label}`}
            onSubmit={(v) => dispatch({ type: 'ADD_ACTIVITY', activity: { ...v, id: newId(), day: activeDay } })}
          />
        </div>
      </div>
    </section>
  );
}
