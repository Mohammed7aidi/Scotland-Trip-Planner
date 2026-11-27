const STATUS = {
  empty: { text: 'New trip', tone: 'neutral' },
  new: { text: 'Not saved yet', tone: 'warn' },
  dirty: { text: 'Unsaved changes', tone: 'warn' },
  saved: { text: 'All changes saved', tone: 'ok' },
};

function CastleMark() {
  return (
    <svg className="brand-mark" viewBox="0 0 48 48" aria-hidden="true" focusable="false">
      <path
        d="M6 42V18h6v5h5v-9h-3V6h5v4h4V6h4v4h4V6h5v8h-3v9h5v-5h6v24H28V32a4 4 0 0 0-8 0v10H6Z"
        fill="currentColor"
      />
    </svg>
  );
}

export default function Header({ tripName, status, onSave, onOpenLibrary, savedCount }) {
  const s = STATUS[status];
  return (
    <header className="app-header">
      <div className="app-header-inner">
        <div className="brand">
          <CastleMark />
          <div>
            <p className="brand-name">Scotland Weekend Planner</p>
            <p className="brand-trip">{tripName.trim() || 'Untitled trip'}</p>
          </div>
        </div>
        <div className="header-actions">
          <span className={`status-pill status-${s.tone}`} role="status">
            {s.text}
          </span>
          <button type="button" className="btn btn-ghost-light" onClick={onOpenLibrary}>
            My trips{savedCount > 0 && <span className="count-badge">{savedCount}</span>}
          </button>
          <button type="button" className="btn btn-gold" onClick={onSave} title="Save (Ctrl+S)">
            Save trip
          </button>
        </div>
      </div>
    </header>
  );
}
