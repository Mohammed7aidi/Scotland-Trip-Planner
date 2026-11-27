import { useId, useRef, useState } from 'react';
import Field from './Field.jsx';
import { ACTIVITY_CATEGORIES } from '../state/constants.js';

const EMPTY = { name: '', time: '', location: '', category: 'castle' };

function validate(v) {
  const errors = {};
  if (!v.name.trim()) errors.name = 'Give the activity a name.';
  if (!v.time) errors.time = 'Pick a time.';
  if (!v.location.trim()) errors.location = "Add a location, like 'Castlehill, Edinburgh'.";
  return errors;
}

// Used for both "add" and "edit". In add mode the form clears after submit.
export default function ActivityForm({ initial, onSubmit, onCancel, submitLabel, mode = 'add' }) {
  const uid = useId();
  const [values, setValues] = useState(initial ?? EMPTY);
  const [errors, setErrors] = useState({});
  const refs = { name: useRef(null), time: useRef(null), location: useRef(null) };

  const set = (field) => (e) => {
    setValues((v) => ({ ...v, [field]: e.target.value }));
    if (errors[field]) setErrors((er) => ({ ...er, [field]: undefined }));
  };

  function handleSubmit(e) {
    e.preventDefault();
    const found = validate(values);
    setErrors(found);
    const first = ['name', 'time', 'location'].find((f) => found[f]);
    if (first) {
      refs[first].current?.focus();
      return;
    }
    onSubmit({ ...values, name: values.name.trim(), location: values.location.trim() });
    if (mode === 'add') {
      setValues((v) => ({ ...EMPTY, category: v.category }));
      refs.name.current?.focus();
    }
  }

  return (
    <form className={`activity-form form-${mode}`} onSubmit={handleSubmit} noValidate>
      <div className="form-grid">
        <Field id={`${uid}-name`} label="Activity" error={errors.name}>
          {(p) => (
            <input {...p} ref={refs.name} type="text" maxLength={80} placeholder="e.g., Stirling Castle" value={values.name} onChange={set('name')} />
          )}
        </Field>
        <Field id={`${uid}-time`} label="Time" error={errors.time}>
          {(p) => <input {...p} ref={refs.time} type="time" value={values.time} onChange={set('time')} />}
        </Field>
        <Field id={`${uid}-cat`} label="Category">
          {(p) => (
            <select {...p} value={values.category} onChange={set('category')}>
              {ACTIVITY_CATEGORIES.map((c) => (
                <option key={c.value} value={c.value}>
                  {c.label}
                </option>
              ))}
            </select>
          )}
        </Field>
        <Field
          id={`${uid}-loc`}
          label="Location"
          error={errors.location}
          hint="Place, Town. The town is used for the weather."
         
        >
          {(p) => (
            <input
              {...p}
              ref={refs.location}
              type="text"
              maxLength={100}
              placeholder="e.g., Castle Esplanade, Stirling"
              value={values.location}
              onChange={set('location')}
            />
          )}
        </Field>
      </div>
      <div className="form-actions">
        <button type="submit" className="btn btn-primary">
          {submitLabel}
        </button>
        {onCancel && (
          <button type="button" className="btn btn-quiet" onClick={onCancel}>
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}
