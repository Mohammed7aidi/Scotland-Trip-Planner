import { useId, useState } from 'react';
import { newId } from '../lib/id.js';

export default function PackingList({ trip, dispatch }) {
  const uid = useId();
  const [text, setText] = useState('');
  const [error, setError] = useState('');
  const packed = trip.packing.filter((p) => p.packed).length;

  function add(e) {
    e.preventDefault();
    const label = text.trim();
    if (!label) return setError('Type an item to add.');
    if (trip.packing.some((p) => p.label.toLowerCase() === label.toLowerCase())) return setError('That item is already on the list.');
    dispatch({ type: 'ADD_PACKING', item: { id: newId(), label, packed: false } });
    setText('');
    setError('');
  }

  return (
    <section className="card area-packing" aria-labelledby={`${uid}-h`}>
      <div className="card-head row">
        <div>
          <h2 id={`${uid}-h`}>Packing list</h2>
          <p className="card-sub">Scottish weather changes fast. Pack layers.</p>
        </div>
        {trip.packing.length > 0 && (
          <p className="pack-progress" aria-live="polite">
            {packed}/{trip.packing.length} packed
          </p>
        )}
      </div>

      {trip.packing.length === 0 ? (
        <div className="empty">
          <p>Your packing list is empty. Start with a waterproof jacket.</p>
        </div>
      ) : (
        <ul className="pack-list">
          {trip.packing.map((p) => (
            <li key={p.id} className={p.packed ? 'is-packed' : ''}>
              <label>
                <input type="checkbox" checked={p.packed} onChange={() => dispatch({ type: 'TOGGLE_PACKING', id: p.id })} />
                <span>{p.label}</span>
              </label>
              <button type="button" className="icon-btn" onClick={() => dispatch({ type: 'REMOVE_PACKING', id: p.id })}>
                <span aria-hidden="true">×</span>
                <span className="sr-only">Remove {p.label}</span>
              </button>
            </li>
          ))}
        </ul>
      )}

      <form className="pack-add" onSubmit={add} noValidate>
        <label htmlFor={`${uid}-item`} className="sr-only">
          New packing item
        </label>
        <input
          id={`${uid}-item`}
          type="text"
          maxLength={60}
          placeholder="Add an item, e.g., Midge repellent"
          value={text}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${uid}-err` : undefined}
          onChange={(e) => {
            setText(e.target.value);
            setError('');
          }}
        />
        <button type="submit" className="btn btn-secondary">
          Add
        </button>
      </form>
      {error && (
        <p id={`${uid}-err`} className="field-error">
          {error}
        </p>
      )}
    </section>
  );
}
