import { useCallback, useEffect, useReducer, useRef, useState } from 'react';
import { tripReducer, createBlankTrip, sameTrip, hasContent, duplicateTrip } from './state/tripReducer.js';
import { loadTrips, saveTrips } from './lib/storage.js';
import { createSampleTrip } from './data/sampleTrip.js';
import Header from './components/Header.jsx';
import TripOverview from './components/TripOverview.jsx';
import BudgetSummary from './components/BudgetSummary.jsx';
import ItineraryEditor from './components/ItineraryEditor.jsx';
import WeatherPanel from './components/WeatherPanel.jsx';
import ExpenseEditor from './components/ExpenseEditor.jsx';
import PackingList from './components/PackingList.jsx';
import TripLibrary from './components/TripLibrary.jsx';
import Toast from './components/Toast.jsx';

export default function App() {
  // Read localStorage once when the app starts.
  const [boot] = useState(() => loadTrips());
  const [savedTrips, setSavedTrips] = useState(boot.trips);
  const [storageError, setStorageError] = useState(boot.error);

  // The trip being edited. Opens the most recent saved trip, or a blank one.
  const [trip, dispatch] = useReducer(tripReducer, null, () => boot.trips[0] ?? createBlankTrip());

  const [libraryOpen, setLibraryOpen] = useState(false);
  const [pending, setPending] = useState(null); // action waiting on "discard unsaved changes?"
  const [nameError, setNameError] = useState('');
  const [toast, setToast] = useState(null);
  const nameInputRef = useRef(null);

  const savedVersion = savedTrips.find((t) => t.id === trip.id);
  const isDirty = savedVersion ? !sameTrip(savedVersion, trip) : hasContent(trip);
  const status = !savedVersion ? (hasContent(trip) ? 'new' : 'empty') : isDirty ? 'dirty' : 'saved';

  const notify = (message, tone = 'success') => setToast({ message, tone, key: Date.now() });

  function persist(nextTrips) {
    const result = saveTrips(nextTrips);
    if (!result.ok) {
      setStorageError(result.error);
      notify(result.error, 'error');
      return false;
    }
    setStorageError(null);
    setSavedTrips(nextTrips);
    return true;
  }

  const saveCurrentTrip = useCallback(() => {
    const name = trip.name.trim();
    if (!name) {
      setNameError('Give your trip a name before saving.');
      nameInputRef.current?.focus();
      return;
    }
    const toSave = { ...trip, name };
    const next = [toSave, ...savedTrips.filter((t) => t.id !== trip.id)];
    if (persist(next)) {
      dispatch({ type: 'LOAD_TRIP', trip: toSave });
      notify(`Saved “${name}”`);
    }
  }, [trip, savedTrips]);

  // Ctrl/Cmd + S saves.
  useEffect(() => {
    const onKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
        e.preventDefault();
        saveCurrentTrip();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [saveCurrentTrip]);

  // Warn before closing the tab with unsaved work.
  useEffect(() => {
    if (!isDirty) return undefined;
    const onUnload = (e) => {
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', onUnload);
    return () => window.removeEventListener('beforeunload', onUnload);
  }, [isDirty]);

  // Run an action that replaces the current trip, asking first if work is unsaved.
  function guardUnsaved(label, run) {
    if (isDirty) {
      setPending({ label, run });
      setLibraryOpen(true);
    } else {
      run();
    }
  }

  function loadIntoEditor(nextTrip, message) {
    dispatch({ type: 'LOAD_TRIP', trip: nextTrip });
    setNameError('');
    setPending(null);
    setLibraryOpen(false);
    if (message) notify(message);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  const library = {
    openTrip: (id) => {
      const t = savedTrips.find((x) => x.id === id);
      if (t) guardUnsaved(`open “${t.name}”`, () => loadIntoEditor(structuredClone(t), `Opened “${t.name}”`));
    },
    newTrip: () => guardUnsaved('start a new trip', () => loadIntoEditor(createBlankTrip(), 'Started a new trip')),
    loadSample: () =>
      guardUnsaved('load the sample trip', () => loadIntoEditor(createSampleTrip(), 'Loaded the sample trip (not saved yet)')),
    duplicate: (id) => {
      const t = savedTrips.find((x) => x.id === id);
      if (!t) return;
      const copy = duplicateTrip(t);
      if (persist([copy, ...savedTrips])) notify(`Duplicated as “${copy.name}”`);
    },
    remove: (id) => {
      const t = savedTrips.find((x) => x.id === id);
      if (persist(savedTrips.filter((x) => x.id !== id))) notify(`Deleted “${t?.name}”`);
    },
  };

  return (
    <>
      <a className="skip-link" href="#main">Skip to planner</a>
      <Header
        tripName={trip.name}
        status={status}
        onSave={saveCurrentTrip}
        onOpenLibrary={() => setLibraryOpen(true)}
        savedCount={savedTrips.length}
      />

      {storageError && (
        <div className="banner banner-warn" role="status">
          {storageError}
        </div>
      )}

      <main id="main" className="layout">
        <TripOverview
          key={`ov-${trip.id}`}
          trip={trip}
          dispatch={dispatch}
          nameError={nameError}
          clearNameError={() => setNameError('')}
          nameInputRef={nameInputRef}
          isEmpty={!hasContent(trip)}
          onLoadSample={library.loadSample}
        />
        <BudgetSummary trip={trip} />
        <ItineraryEditor key={`it-${trip.id}`} trip={trip} dispatch={dispatch} />
        <WeatherPanel key={`we-${trip.id}`} trip={trip} />
        <ExpenseEditor key={`ex-${trip.id}`} trip={trip} dispatch={dispatch} />
        <PackingList trip={trip} dispatch={dispatch} />
      </main>

      <footer className="site-footer">
        <p>
          Sample costs are demonstration data, not real travel quotes. Trips are saved in this browser on this device
          only. Weather data by <a href="https://open-meteo.com/" target="_blank" rel="noreferrer">Open-Meteo.com</a>.
        </p>
        <p>Scotland Weekend Planner · CGS3853 Web Systems for IT · Mohammad Zaidi</p>
      </footer>

      <TripLibrary
        open={libraryOpen}
        onClose={() => {
          setLibraryOpen(false);
          setPending(null);
        }}
        trips={savedTrips}
        currentId={trip.id}
        pending={pending}
        onConfirmPending={() => pending?.run()}
        onCancelPending={() => setPending(null)}
        {...library}
      />

      <Toast toast={toast} onDone={() => setToast(null)} />
    </>
  );
}
