import { v4 as uuidv4 } from 'uuid';
import { CURRENCIES, EXPENSE_CATEGORIES, TRIP_CATEGORIES } from '../constants';

/** Generate a UUID */
export const generateUUID = () => uuidv4();

/** Format currency amount */
export function formatCurrency(amount, currencyCode = 'INR') {
  const currency = CURRENCIES.find(c => c.value === currencyCode) || CURRENCIES[0];
  return `${currency.symbol}${Number(amount || 0).toLocaleString('en-IN', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  })}`;
}

/** Format date to readable string */
export function formatDate(dateStr) {
  if (!dateStr) return '';
  try {
    return new Date(dateStr).toLocaleDateString('en-IN', {
      day: '2-digit', month: 'short', year: 'numeric',
    });
  } catch { return dateStr; }
}

/** Get initials from name */
export function getInitials(name = '') {
  return name
    .trim()
    .split(' ')
    .slice(0, 2)
    .map(w => w[0]?.toUpperCase() || '')
    .join('');
}

/** Get expense category object */
export function getCategoryInfo(value) {
  return EXPENSE_CATEGORIES.find(c => c.value === value) || EXPENSE_CATEGORIES[EXPENSE_CATEGORIES.length - 1];
}

/** Get trip category object */
export function getTripCategoryInfo(value) {
  return TRIP_CATEGORIES.find(c => c.value === value) || TRIP_CATEGORIES[TRIP_CATEGORIES.length - 1];
}

/** Truncate text */
export function truncate(str, maxLen = 40) {
  if (!str) return '';
  return str.length > maxLen ? str.slice(0, maxLen) + '…' : str;
}

/** Deep clone an object */
export function deepClone(obj) {
  return JSON.parse(JSON.stringify(obj));
}

/** Debounce a function */
export function debounce(fn, delay = 300) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delay);
  };
}

/** Sort array of objects by a key */
export function sortBy(arr, key, direction = 'asc') {
  return [...arr].sort((a, b) => {
    const va = a[key], vb = b[key];
    if (va == null) return 1;
    if (vb == null) return -1;
    if (typeof va === 'string') return direction === 'asc' ? va.localeCompare(vb) : vb.localeCompare(va);
    return direction === 'asc' ? va - vb : vb - va;
  });
}

/** Filter expenses by search query */
export function filterExpenses(expenses, query) {
  if (!query) return expenses;
  const q = query.toLowerCase();
  return expenses.filter(e =>
    e.title?.toLowerCase().includes(q) ||
    e.description?.toLowerCase().includes(q) ||
    e.category?.toLowerCase().includes(q) ||
    e.notes?.toLowerCase().includes(q) ||
    (e.tags || []).some(t => t.toLowerCase().includes(q))
  );
}

/** Get relative time string */
export function timeAgo(dateStr) {
  if (!dateStr) return '';
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins  = Math.floor(diff / 60000);
  if (mins < 1)   return 'just now';
  if (mins < 60)  return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days  = Math.floor(hours / 24);
  if (days < 30)  return `${days}d ago`;
  return formatDate(dateStr);
}
