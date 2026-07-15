/**
 * Balance engine
 * Computes each member's total paid, total share, and net balance.
 * Also generates minimized settlement transactions.
 */

/**
 * calculateBalances
 * @param {string[]} memberIds - all members in the trip
 * @param {object[]} expenses  - all expenses for the trip
 * @returns {object[]} - array of { memberId, totalPaid, totalShare, netBalance }
 *   netBalance > 0 → gets back money (creditor)
 *   netBalance < 0 → owes money (debtor)
 */
export function calculateBalances(memberIds, expenses) {
  const paid  = Object.fromEntries(memberIds.map(id => [id, 0]));
  const share = Object.fromEntries(memberIds.map(id => [id, 0]));

  for (const expense of expenses) {
    // Tally what each member paid
    for (const p of expense.paidBy) {
      if (paid[p.memberId] !== undefined) {
        paid[p.memberId] += p.amount;
      }
    }
    // Tally each member's share
    for (const s of expense.splits) {
      if (share[s.memberId] !== undefined) {
        share[s.memberId] += s.amount;
      }
    }
  }

  return memberIds.map(memberId => ({
    memberId,
    totalPaid:   Math.round(paid[memberId]  * 100) / 100,
    totalShare:  Math.round(share[memberId] * 100) / 100,
    netBalance:  Math.round((paid[memberId] - share[memberId]) * 100) / 100,
  }));
}

/**
 * calculateSettlements
 * Greedy debt-minimization algorithm.
 * Returns the minimum number of transactions to settle all debts.
 * @param {object[]} balances - output of calculateBalances
 * @returns {object[]} - [{ from, to, amount }]
 */
export function calculateSettlements(balances) {
  // Separate into creditors (net > 0) and debtors (net < 0)
  const creditors = balances
    .filter(b => b.netBalance > 0.01)
    .map(b => ({ memberId: b.memberId, amount: b.netBalance }))
    .sort((a, b) => b.amount - a.amount);

  const debtors = balances
    .filter(b => b.netBalance < -0.01)
    .map(b => ({ memberId: b.memberId, amount: Math.abs(b.netBalance) }))
    .sort((a, b) => b.amount - a.amount);

  const settlements = [];

  let ci = 0, di = 0;
  while (ci < creditors.length && di < debtors.length) {
    const credit = creditors[ci];
    const debt   = debtors[di];
    const amount = Math.min(credit.amount, debt.amount);

    if (amount > 0.01) {
      settlements.push({
        from:   debt.memberId,
        to:     credit.memberId,
        amount: Math.round(amount * 100) / 100,
      });
    }

    credit.amount = Math.round((credit.amount - amount) * 100) / 100;
    debt.amount   = Math.round((debt.amount   - amount) * 100) / 100;

    if (credit.amount < 0.01) ci++;
    if (debt.amount   < 0.01) di++;
  }

  return settlements;
}

/**
 * calculateCategoryTotals
 * @param {object[]} expenses
 * @returns {object[]} - [{ category, total, count }]
 */
export function calculateCategoryTotals(expenses) {
  const map = {};
  for (const exp of expenses) {
    if (!map[exp.category]) map[exp.category] = { category: exp.category, total: 0, count: 0 };
    map[exp.category].total += exp.amount;
    map[exp.category].count += 1;
  }
  return Object.values(map).sort((a, b) => b.total - a.total);
}

/**
 * calculateMemberContributions
 * How much each member paid vs owed
 */
export function calculateMemberContributions(memberIds, expenses) {
  return calculateBalances(memberIds, expenses);
}

/**
 * calculateMonthlySpending
 * Group expenses by month for area/bar chart
 */
export function calculateMonthlySpending(expenses) {
  const map = {};
  for (const exp of expenses) {
    const month = exp.paidDate ? exp.paidDate.slice(0, 7) : 'Unknown';
    if (!map[month]) map[month] = { month, total: 0, count: 0 };
    map[month].total += exp.amount;
    map[month].count += 1;
  }
  return Object.values(map).sort((a, b) => a.month.localeCompare(b.month));
}

/**
 * calculateStatistics
 * Returns summary stats for a set of expenses
 */
export function calculateStatistics(expenses) {
  if (!expenses.length) return { total: 0, average: 0, max: 0, min: 0, count: 0 };
  const amounts = expenses.map(e => e.amount);
  return {
    total:   Math.round(amounts.reduce((s, a) => s + a, 0) * 100) / 100,
    average: Math.round((amounts.reduce((s, a) => s + a, 0) / amounts.length) * 100) / 100,
    max:     Math.max(...amounts),
    min:     Math.min(...amounts),
    count:   amounts.length,
  };
}
