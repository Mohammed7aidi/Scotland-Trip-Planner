import { useId, useRef, useState } from 'react';
import Field from './Field.jsx';
import { EXPENSE_CATEGORIES } from '../state/constants.js';
import { centsToInput, parseDollars } from '../lib/money.js';

function validate(v) {
  const errors = {};
  if (!v.description.trim()) errors.description = 'Describe the expense.';
  const cents = parseDollars(v.amount);
  if (cents === null) errors.amount = 'Enter an amount, like 250 or 89.99.';
  else if (cents === 0) errors.amount = 'Amount must be more than $0.';
  else if (cents > 100_000_000) errors.amount = 'That amount is over $1,000,000.';
  return { errors, cents };
}

export default function ExpenseForm({ initial, onSubmit, onCancel, submitLabel, mode = 'add' }) {
  const uid = useId();
  const [values, setValues] = useState(
    initial
      ? { category: initial.category, description: initial.description, amount: centsToInput(initial.amountCents) }
      : { category: 'lodging', description: '', amount: '' }
  );
  const [errors, setErrors] = useState({});
  const descRef = useRef(null);
  const amountRef = useRef(null);

  const set = (field) => (e) => {
    setValues((v) => ({ ...v, [field]: e.target.value }));
    if (errors[field]) setErrors((er) => ({ ...er, [field]: undefined }));
  };

  function handleSubmit(e) {
    e.preventDefault();
    const { errors: found, cents } = validate(values);
    setErrors(found);
    if (found.description) return descRef.current?.focus();
    if (found.amount) return amountRef.current?.focus();
    onSubmit({ category: values.category, description: values.description.trim(), amountCents: cents });
    if (mode === 'add') {
      setValues((v) => ({ category: v.category, description: '', amount: '' }));
      descRef.current?.focus();
    }
  }

  return (
    <form className={`expense-form form-${mode}`} onSubmit={handleSubmit} noValidate>
      <div className="expense-form-grid">
        <Field id={`${uid}-cat`} label="Category">
          {(p) => (
            <select {...p} value={values.category} onChange={set('category')}>
              {EXPENSE_CATEGORIES.map((c) => (
                <option key={c.value} value={c.value}>
                  {c.label}
                </option>
              ))}
            </select>
          )}
        </Field>
        <Field id={`${uid}-desc`} label="Description" error={errors.description}>
          {(p) => (
            <input {...p} ref={descRef} type="text" maxLength={80} placeholder="e.g., Castle hotel, 2 nights" value={values.description} onChange={set('description')} />
          )}
        </Field>
        <Field id={`${uid}-amt`} label="Amount (USD)" error={errors.amount}>
          {(p) => (
            <div className="input-prefix">
              <span aria-hidden="true">$</span>
              <input {...p} ref={amountRef} type="text" inputMode="decimal" placeholder="0" value={values.amount} onChange={set('amount')} />
            </div>
          )}
        </Field>
        <div className="form-actions inline">
          <button type="submit" className="btn btn-primary">
            {submitLabel}
          </button>
          {onCancel && (
            <button type="button" className="btn btn-quiet" onClick={onCancel}>
              Cancel
            </button>
          )}
        </div>
      </div>
    </form>
  );
}
