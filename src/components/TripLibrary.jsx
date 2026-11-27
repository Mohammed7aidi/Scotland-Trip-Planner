import { useEffect, useId, useRef, useState } from 'react';
import { getBudget } from '../state/tripReducer.js';
import { formatCents } from '../lib/money.js';

// Uses the native <dialog> element: it traps focus, closes on Escape,
// and returns focus to the button that opened it.
export default function TripLibrary({
  open,
  onClose,
  trips,
  currentId,
  pending,
  onConfirmPending,
  onCancelPending,
  openTrip,
  newTrip,
  loadSample,
  duplicate,
  remove,
}) {
  const uid = useId();
  const ref = useRef(null);
  const [confirmId, setConfirmId] = useState(null);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
    if (!open) setConfirmId(null);
  }, [open]);

  return (
    <dialog ref={ref} className="library" aria-labelledby={`${uid}-h`} onClose={onClose} onCancel={onClose}>
      <div className="library-head">
        <h2 id={`${uid}-h`}>My trips</h2>
        <button type="button" className="icon-btn" onClick={onClose}>
          <span aria-hidden="true">×</span>
          <span className="sr-only">Close</span>
        </button>
      </div>

      <p className="storage-note">
        <span aria-hidden="true">💾</span> Trips are saved in <strong>this browser on this device only</strong> (using
        localStorage). Clearing your browser data deletes them.
      </p>

      {pending && (
        <div className="alert alert-warn pending" role="alert">
          <p>
            You have unsaved changes. Discard them and {pending.label}?
          </p>
          <div className="form-actions">
            <button type="button" className="btn btn-danger btn-sm" onClick={onConfirmPending}>
              Discard changes
            </button>
            <button type="button" className="btn btn-quiet btn-sm" onClick={onCancelPending}>
              Keep editing
            </button>
          </div>
        </div>
      )}

      <div className="library-actions">
        <button type="button" className="btn btn-primary" onClick={newTrip}>
          + New trip
        </button>
        <button type="button" className="btn btn-secondary" onClick={loadSample}>
          Load sample trip
        </button>
      </div>

      {trips.length === 0 ? (
        <div className="empty">
          <p>No saved trips yet. Name your trip and press “Save trip”.</p>
        </div>
      ) : (
        <ul className="trip-list">
          {trips.map((t) => {
            const b = getBudget(t);
            return (
              <li key={t.id} className={t.id === currentId ? 'is-current' : ''}>
                <div className="trip-info">
                  <p className="trip-name">
                    {t.name}
                    {t.id === currentId && <span className="tag">Open now</span>}
                  </p>
                  <p className="muted small">
                    {t.activities.length} activities · {formatCents(b.totalCents)} of {formatCents(t.spendingLimitCents)}
                    {b.isOver && <span className="text-danger"> · over budget</span>} · saved{' '}
                    {new Date(t.updatedAt).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })}
                  </p>
                </div>
                <div className="trip-btns">
                  {confirmId === t.id ? (
                    <>
                      <span className="small">Delete for good?</span>
                      <button
                        type="button"
                        className="btn btn-danger btn-sm"
                        onClick={() => {
                          remove(t.id);
                          setConfirmId(null);
                        }}
                      >
                        Delete
                      </button>
                      <button type="button" className="btn btn-quiet btn-sm" onClick={() => setConfirmId(null)}>
                        Cancel
                      </button>
                    </>
                  ) : (
                    <>
                      <button type="button" className="btn btn-secondary btn-sm" onClick={() => openTrip(t.id)} disabled={t.id === currentId}>
                        Open<span className="sr-only"> {t.name}</span>
                      </button>
                      <button type="button" className="btn btn-quiet btn-sm" onClick={() => duplicate(t.id)}>
                        Duplicate<span className="sr-only"> {t.name}</span>
                      </button>
                      <button type="button" className="btn btn-quiet btn-sm" onClick={() => setConfirmId(t.id)}>
                        Delete<span className="sr-only"> {t.name}</span>
                      </button>
                    </>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </dialog>
  );
}
