import { useId } from 'react';
import { getBudget } from '../state/tripReducer.js';
import { EXPENSE_CATEGORIES } from '../state/constants.js';
import { DAYS } from '../state/constants.js';
import { formatCents } from '../lib/money.js';

// Everything here is calculated from trip.expenses on each render.
export default function BudgetSummary({ trip }) {
  const uid = useId();
  const b = getBudget(trip);
  const pct = Math.round(b.percentUsed * 100);
  const level = b.isOver ? 'over' : b.percentUsed >= 0.9 ? 'close' : 'ok';
  const packed = trip.packing.filter((p) => p.packed).length;

  return (
    <aside className="area-budget" aria-labelledby={`${uid}-h`}>
      <div className="card budget-card">
        <h2 id={`${uid}-h`}>Budget</h2>

        <dl className="budget-figures">
          <div>
            <dt>Planned</dt>
            <dd className="fig-lg">{formatCents(b.totalCents)}</dd>
          </div>
          <div>
            <dt>Limit</dt>
            <dd>{formatCents(trip.spendingLimitCents)}</dd>
          </div>
          <div>
            <dt>{b.isOver ? 'Over by' : 'Remaining'}</dt>
            <dd className={b.isOver ? 'text-danger' : 'text-ok'}>{formatCents(Math.abs(b.remainingCents))}</dd>
          </div>
        </dl>

        <div
          className={`meter meter-${level}`}
          role="meter"
          aria-label="Share of spending limit used"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.min(pct, 100)}
          aria-valuetext={`${pct}% of limit used`}
        >
          <div className="meter-fill" style={{ width: `${Math.min(pct, 100)}%` }} />
        </div>
        <p className="meter-caption">{pct}% of your limit used</p>

        <div aria-live="polite">
          {b.isOver && (
            <p className="alert alert-danger" role="alert">
              <strong>Over budget.</strong> You're {formatCents(-b.remainingCents)} over your{' '}
              {formatCents(trip.spendingLimitCents)} limit. Trim an expense or raise the limit.
            </p>
          )}
          {level === 'close' && <p className="alert alert-warn">Heads up: you've used {pct}% of your limit.</p>}
        </div>

        <h3 className="mini-head">By category</h3>
        {b.totalCents === 0 ? (
          <p className="muted small">Add expenses to see where your money goes.</p>
        ) : (
          <ul className="cat-bars">
            {EXPENSE_CATEGORIES.map((c) => {
              const v = b.byCategory[c.value];
              const share = b.totalCents ? v / b.totalCents : 0;
              return (
                <li key={c.value}>
                  <div className="cat-bar-label">
                    <span>
                      <span className={`dot dot-${c.value}`} aria-hidden="true" />
                      {c.label}
                    </span>
                    <span>
                      {formatCents(v)} <span className="muted">· {Math.round(share * 100)}%</span>
                    </span>
                  </div>
                  <div className="cat-bar-track" aria-hidden="true">
                    <div className={`cat-bar-fill bg-${c.value}`} style={{ width: `${share * 100}%` }} />
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      <div className="card glance-card">
        <h2 className="mini-head-lg">At a glance</h2>
        <ul className="glance">
          {DAYS.map((d) => (
            <li key={d.key}>
              <span>{d.label}</span>
              <span>{trip.activities.filter((a) => a.day === d.key).length} activities</span>
            </li>
          ))}
          <li>
            <span>Packing</span>
            <span>
              {packed} of {trip.packing.length} packed
            </span>
          </li>
        </ul>
      </div>
    </aside>
  );
}
