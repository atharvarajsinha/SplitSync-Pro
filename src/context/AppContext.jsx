import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { loadAppData, saveSlice } from '../storage/localStorage';
import { LS_KEYS } from '../constants';
import { generateUUID } from '../utils/helpers';

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [trips,     setTripsRaw]     = useState([]);
  const [members,   setMembersRaw]   = useState([]);
  const [expenses,  setExpensesRaw]  = useState([]);
  const [settings,  setSettingsRaw]  = useState({ currency: 'INR' });
  const [recent,    setRecentRaw]    = useState([]);
  const [favorites, setFavoritesRaw] = useState([]);
  const [activity,  setActivityRaw]  = useState([]);
  const [loaded,    setLoaded]       = useState(false);

  // ── Bootstrap — load from localStorage on mount ────────────────────────
  useEffect(() => {
    const data = loadAppData();
    setTripsRaw(data.trips);
    setMembersRaw(data.members);
    setExpensesRaw(data.expenses);
    setSettingsRaw(data.settings);
    setRecentRaw(data.recent);
    setFavoritesRaw(data.favorites);
    setActivityRaw(data.activity);
    setLoaded(true);
  }, []);

  // ── Persist helpers — every setter also writes to localStorage ─────────
  // These use functional updater form so callers can pass either a value
  // or an updater function (prev => next), matching React setState behaviour.
  const setTrips = useCallback((valOrUpdater) => {
    setTripsRaw(prev => {
      const next = typeof valOrUpdater === 'function' ? valOrUpdater(prev) : valOrUpdater;
      saveSlice(LS_KEYS.TRIPS, next);
      return next;
    });
  }, []);

  const setMembers = useCallback((valOrUpdater) => {
    setMembersRaw(prev => {
      const next = typeof valOrUpdater === 'function' ? valOrUpdater(prev) : valOrUpdater;
      saveSlice(LS_KEYS.MEMBERS, next);
      return next;
    });
  }, []);

  const setExpenses = useCallback((valOrUpdater) => {
    setExpensesRaw(prev => {
      const next = typeof valOrUpdater === 'function' ? valOrUpdater(prev) : valOrUpdater;
      saveSlice(LS_KEYS.EXPENSES, next);
      return next;
    });
  }, []);

  const setSettings = useCallback((valOrUpdater) => {
    setSettingsRaw(prev => {
      const next = typeof valOrUpdater === 'function' ? valOrUpdater(prev) : valOrUpdater;
      saveSlice(LS_KEYS.SETTINGS, next);
      return next;
    });
  }, []);

  const setRecent = useCallback((valOrUpdater) => {
    setRecentRaw(prev => {
      const next = typeof valOrUpdater === 'function' ? valOrUpdater(prev) : valOrUpdater;
      saveSlice(LS_KEYS.RECENT, next);
      return next;
    });
  }, []);

  const setFavorites = useCallback((valOrUpdater) => {
    setFavoritesRaw(prev => {
      const next = typeof valOrUpdater === 'function' ? valOrUpdater(prev) : valOrUpdater;
      saveSlice(LS_KEYS.FAVORITES, next);
      return next;
    });
  }, []);

  const setActivity = useCallback((valOrUpdater) => {
    setActivityRaw(prev => {
      const next = typeof valOrUpdater === 'function' ? valOrUpdater(prev) : valOrUpdater;
      saveSlice(LS_KEYS.ACTIVITY, next);
      return next;
    });
  }, []);

  // ── Activity log ───────────────────────────────────────────────────────
  const logActivity = useCallback((action, details) => {
    const entry = { id: generateUUID(), action, details, timestamp: new Date().toISOString() };
    setActivity(prev => [entry, ...prev].slice(0, 100));
  }, [setActivity]);

  // ── Recent trips ───────────────────────────────────────────────────────
  const markRecentTrip = useCallback((tripId) => {
    setRecent(prev => [tripId, ...prev.filter(id => id !== tripId)].slice(0, 10));
  }, [setRecent]);

  // ── Favorites ──────────────────────────────────────────────────────────
  const toggleFavorite = useCallback((tripId) => {
    setFavorites(prev =>
      prev.includes(tripId) ? prev.filter(id => id !== tripId) : [...prev, tripId]
    );
  }, [setFavorites]);

  // ── TRIPS CRUD ─────────────────────────────────────────────────────────
  const addTrip = useCallback((trip) => {
    const newTrip = { ...trip, id: generateUUID(), createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() };
    setTrips(prev => [newTrip, ...prev]);
    logActivity('created_trip', { tripId: newTrip.id, name: newTrip.name });
    return newTrip;
  }, [setTrips, logActivity]);

  const updateTrip = useCallback((id, updates) => {
    setTrips(prev => prev.map(t => t.id === id ? { ...t, ...updates, updatedAt: new Date().toISOString() } : t));
    logActivity('updated_trip', { tripId: id });
  }, [setTrips, logActivity]);

  const deleteTrip = useCallback((id) => {
    setTrips(prev    => prev.filter(t => t.id !== id));
    setMembers(prev  => prev.filter(m => m.tripId !== id));
    setExpenses(prev => prev.filter(e => e.tripId !== id));
    logActivity('deleted_trip', { tripId: id });
  }, [setTrips, setMembers, setExpenses, logActivity]);

  const duplicateTrip = useCallback((id) => {
    // Read current state via functional updater pattern — capture inside setter
    let newTrip = null;
    setTrips(prevTrips => {
      const trip = prevTrips.find(t => t.id === id);
      if (!trip) return prevTrips;
      const newId = generateUUID();
      newTrip = { ...trip, id: newId, name: `${trip.name} (Copy)`, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() };
      return [newTrip, ...prevTrips];
    });
    setMembers(prevMembers => {
      const tripMembers = prevMembers.filter(m => m.tripId === id);
      const idMap = {};
      const newMembers = tripMembers.map(m => {
        const nid = generateUUID();
        idMap[m.id] = nid;
        return { ...m, id: nid, tripId: newTrip?.id };
      });
      setExpenses(prevExpenses => {
        const tripExpenses = prevExpenses.filter(e => e.tripId === id);
        const remapId = mid => idMap[mid] || mid;
        const newExpenses = tripExpenses.map(e => ({
          ...e, id: generateUUID(), tripId: newTrip?.id,
          paidBy:       e.paidBy.map(p => ({ ...p, memberId: remapId(p.memberId) })),
          splits:       e.splits.map(s => ({ ...s, memberId: remapId(s.memberId) })),
          participants: e.participants.map(remapId),
        }));
        return [...newExpenses, ...prevExpenses];
      });
      return [...newMembers, ...prevMembers];
    });
    logActivity('duplicated_trip', { originalId: id });
    return newTrip;
  }, [setTrips, setMembers, setExpenses, logActivity]);

  // ── MEMBERS CRUD ───────────────────────────────────────────────────────
  const addMember = useCallback((member) => {
    const newMember = { ...member, id: generateUUID(), createdAt: new Date().toISOString() };
    setMembers(prev => [...prev, newMember]);
    logActivity('added_member', { tripId: member.tripId, name: member.name });
    return newMember;
  }, [setMembers, logActivity]);

  const updateMember = useCallback((id, updates) => {
    setMembers(prev => prev.map(m => m.id === id ? { ...m, ...updates } : m));
  }, [setMembers]);

  const deleteMember = useCallback((id) => {
    setMembers(prev => prev.filter(m => m.id !== id));
  }, [setMembers]);

  // ── EXPENSES CRUD ──────────────────────────────────────────────────────
  const addExpense = useCallback((expense) => {
    const newExpense = { ...expense, id: generateUUID(), createdAt: new Date().toISOString() };
    setExpenses(prev => [newExpense, ...prev]);
    logActivity('added_expense', { tripId: expense.tripId, title: expense.title, amount: expense.amount });
    return newExpense;
  }, [setExpenses, logActivity]);

  const updateExpense = useCallback((id, updates) => {
    setExpenses(prev => prev.map(e => e.id === id ? { ...e, ...updates } : e));
    logActivity('updated_expense', { expenseId: id });
  }, [setExpenses, logActivity]);

  const deleteExpense = useCallback((id) => {
    setExpenses(prev => prev.filter(e => e.id !== id));
    logActivity('deleted_expense', { expenseId: id });
  }, [setExpenses, logActivity]);

  const duplicateExpense = useCallback((id) => {
    setExpenses(prev => {
      const exp = prev.find(e => e.id === id);
      if (!exp) return prev;
      const newExp = { ...exp, id: generateUUID(), title: `${exp.title} (Copy)`, createdAt: new Date().toISOString() };
      return [newExp, ...prev];
    });
  }, [setExpenses]);

  // ── Settings ───────────────────────────────────────────────────────────
  const updateSettings = useCallback((updates) => {
    setSettings(prev => ({ ...prev, ...updates }));
  }, [setSettings]);

  const resetApp = useCallback(() => {
    setTrips([]);
    setMembers([]);
    setExpenses([]);
    setSettings({ currency: 'INR' });
    setRecent([]);
    setFavorites([]);
    setActivity([]);
  }, [setTrips, setMembers, setExpenses, setSettings, setRecent, setFavorites, setActivity]);

  // clearAllData is the same as reset for a blank-slate app
  const clearAllData = resetApp;

  // ── Selectors ──────────────────────────────────────────────────────────
  const getTripMembers  = useCallback((tripId) => members.filter(m => m.tripId === tripId),  [members]);
  const getTripExpenses = useCallback((tripId) => expenses.filter(e => e.tripId === tripId), [expenses]);
  const getTripById     = useCallback((id) => trips.find(t => t.id === id),   [trips]);
  const getMemberById   = useCallback((id) => members.find(m => m.id === id), [members]);

  const value = {
    trips, members, expenses, settings, recent, favorites, activity, loaded,
    addTrip, updateTrip, deleteTrip, duplicateTrip,
    addMember, updateMember, deleteMember,
    addExpense, updateExpense, deleteExpense, duplicateExpense,
    updateSettings, resetApp, clearAllData,
    markRecentTrip, toggleFavorite,
    getTripMembers, getTripExpenses, getTripById, getMemberById,
    logActivity,
    setTrips, setMembers, setExpenses,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export const useApp = () => {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
};
