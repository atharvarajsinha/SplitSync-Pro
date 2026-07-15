import { useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { calculateBalances, calculateSettlements } from '../utils/balanceEngine';

/**
 * useBalances — compute balances and settlements for a trip.
 * Returns empty results when tripId is falsy.
 */
export function useBalances(tripId) {
  const { getTripMembers, getTripExpenses } = useApp();

  const members  = useMemo(() => (tripId ? getTripMembers(tripId)  : []), [tripId, getTripMembers]);
  const expenses = useMemo(() => (tripId ? getTripExpenses(tripId) : []), [tripId, getTripExpenses]);

  const balances = useMemo(() =>
    calculateBalances(members.map(m => m.id), expenses),
    [members, expenses]
  );

  const settlements = useMemo(() =>
    calculateSettlements(balances),
    [balances]
  );

  const totalExpenses = useMemo(() =>
    expenses.reduce((s, e) => s + e.amount, 0),
    [expenses]
  );

  // Enrich balances with member name for display
  const enrichedBalances = useMemo(() =>
    balances.map(b => ({
      ...b,
      member: members.find(m => m.id === b.memberId),
    })),
    [balances, members]
  );

  const enrichedSettlements = useMemo(() =>
    settlements.map(s => ({
      ...s,
      fromMember: members.find(m => m.id === s.from),
      toMember:   members.find(m => m.id === s.to),
    })),
    [settlements, members]
  );

  return {
    balances: enrichedBalances,
    settlements: enrichedSettlements,
    rawBalances: balances,
    rawSettlements: settlements,
    members,
    expenses,
    totalExpenses,
  };
}
