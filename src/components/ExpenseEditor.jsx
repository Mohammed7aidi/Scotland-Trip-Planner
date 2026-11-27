import { useId, useState } from 'react';
import ExpenseForm from './ExpenseForm.jsx';
import { EXPENSE_CATEGORIES, categoryLabel } from '../state/constants.js';
import { formatCents } from '../lib/money.js';
import { getBudget } from '../state/tripReducer.js';
import { newId } from '../lib/id.js';

const order = Object.fromEntries(EXPENSE_CATEGORIES.map((c, i) => [c.value, i]));

export default function ExpenseEditor({ trip, dispatch }) {
  const uid = useId();
  const [editingId, setEditingId] = useState(null);
  const [confirmId, setConfirmId] = useState(null);
  const rows = [...trip.expenses].sort((a, b) => order[a.category] - order[b.category]);
  const { totalCents } = getBudget(trip);

  return (
    <section className="card area-expenses" aria-labelledby={`${uid}-h`}>
      <div className="card-head">
        <h2 id={`${uid}-h`}>Expenses</h2>
        <p className="card-sub">
          Every change updates the budget instantly. Activity costs go here only, so nothing is counted twice.
        </p>
      </div>

      {rows.length === 0 ? (
        <div className="empty">
          <p>No expenses yet. Add lodging, food, activities or shopping below.</p>
        </div>
      ) : (
        <table className="expense-table">
          <caption className="sr-only">Planned expenses</caption>
          <thead>
            <tr>
              <th scope="col">Category</th>
              <th scope="col">Description</th>
              <th scope="col" className="num">
                Amount
              </th>
              <th scope="col">
                <span className="sr-only">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((e) =>
              editingId === e.id ? (
                <tr key={e.id} className="editing-row">
                  <td colSpan={4}>
                    <ExpenseForm
                      mode="edit"
                      initial={e}
                      submitLabel="Save"
                      onCancel={() => setEditingId(null)}
                      onSubmit={(v) => {
                        dispatch({ type: 'UPDATE_EXPENSE', expense: { ...e, ...v } });
                        setEditingId(null);
                      }}
                    />
                  </td>
                </tr>
              ) : (
                <tr key={e.id}>
                  <td data-label="Category">
                    <span className={`dot dot-${e.category}`} aria-hidden="true" />
                    {categoryLabel(EXPENSE_CATEGORIES, e.category)}
                  </td>
                  <td data-label="Description">{e.description}</td>
                  <td data-label="Amount" className="num">
                    {formatCents(e.amountCents)}
                  </td>
                  <td className="row-actions">
                    {confirmId === e.id ? (
                      <>
                        <button
                          type="button"
                          className="btn btn-danger btn-sm"
                          onClick={() => {
                            dispatch({ type: 'REMOVE_EXPENSE', id: e.id });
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
                        <button type="button" className="btn btn-quiet btn-sm" onClick={() => setEditingId(e.id)}>
                          Edit<span className="sr-only"> {e.description}</span>
                        </button>
                        <button type="button" className="btn btn-quiet btn-sm" onClick={() => setConfirmId(e.id)}>
                          Remove<span className="sr-only"> {e.description}</span>
                        </button>
                      </>
                    )}
                  </td>
                </tr>
              )
            )}
          </tbody>
          <tfoot>
            <tr>
              <th scope="row" colSpan={2}>
                Total
              </th>
              <td className="num total-cell">{formatCents(totalCents)}</td>
              <td />
            </tr>
          </tfoot>
        </table>
      )}

      <div className="add-block">
        <h3 className="mini-head">Add an expense</h3>
        <ExpenseForm submitLabel="Add expense" onSubmit={(v) => dispatch({ type: 'ADD_EXPENSE', expense: { ...v, id: newId() } })} />
      </div>
    </section>
  );
}
