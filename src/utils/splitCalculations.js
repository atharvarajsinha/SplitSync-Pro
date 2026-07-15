/**
 * Split calculation utilities
 * All functions return an array of { memberId, amount } objects
 */

/**
 * Equal split — divide amount evenly across participants.
 * Last member absorbs rounding remainder.
 */
export function calculateEqualSplit(amount, participantIds) {
  if (!participantIds.length) return [];
  const perPerson = Math.floor((amount / participantIds.length) * 100) / 100;
  const remainder = Math.round((amount - perPerson * participantIds.length) * 100) / 100;
  return participantIds.map((memberId, i) => ({
    memberId,
    amount: i === participantIds.length - 1
      ? Math.round((perPerson + remainder) * 100) / 100
      : perPerson,
  }));
}

/**
 * Percentage split — each member has a defined percentage.
 * Percentages must sum to 100.
 */
export function calculatePercentageSplit(amount, splits) {
  // splits: [{ memberId, percentage }]
  return splits.map(({ memberId, percentage }) => ({
    memberId,
    amount: Math.round((amount * percentage) / 100 * 100) / 100,
  }));
}

/**
 * Share split — each member has a number of shares.
 * Amount per share = total / totalShares.
 */
export function calculateShareSplit(amount, splits) {
  // splits: [{ memberId, shares }]
  const totalShares = splits.reduce((sum, s) => sum + s.shares, 0);
  if (totalShares === 0) return [];
  const amountPerShare = amount / totalShares;
  return splits.map(({ memberId, shares }) => ({
    memberId,
    amount: Math.round(amountPerShare * shares * 100) / 100,
  }));
}

/**
 * Exact split — each member has a manually entered amount.
 * Must sum to total amount (caller validates).
 */
export function calculateExactSplit(splits) {
  // splits: [{ memberId, amount }]
  return splits.map(({ memberId, amount }) => ({ memberId, amount }));
}

/**
 * Validate percentage split — total must equal 100
 */
export function validatePercentageSplit(splits) {
  const total = splits.reduce((sum, s) => sum + (parseFloat(s.percentage) || 0), 0);
  return Math.abs(total - 100) < 0.01;
}

/**
 * Validate exact split — sum must equal expense amount
 */
export function validateExactSplit(splits, amount) {
  const total = splits.reduce((sum, s) => sum + (parseFloat(s.amount) || 0), 0);
  return Math.abs(total - amount) < 0.01;
}
