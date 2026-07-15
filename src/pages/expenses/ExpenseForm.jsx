import { useEffect, useState } from 'react';
import Modal    from '../../components/ui/Modal';
import Input    from '../../components/ui/Input';
import Select   from '../../components/ui/Select';
import Textarea from '../../components/ui/Textarea';
import Button   from '../../components/ui/Button';
import Avatar   from '../../components/ui/Avatar';
import Badge    from '../../components/ui/Badge';
import { EXPENSE_CATEGORIES, SPLIT_METHODS } from '../../constants';
import {
  calculateEqualSplit, calculatePercentageSplit,
  calculateShareSplit, validatePercentageSplit, validateExactSplit,
} from '../../utils/splitCalculations';
import { formatCurrency } from '../../utils/helpers';

const EMPTY_FORM = {
  title: '', description: '', category: 'food',
  amount: '', paidDate: new Date().toISOString().slice(0, 10),
  splitMethod: 'equal', notes: '', tags: '',
  isAdvance: false,
};

// ── Sub-component: Payer row ───────────────────────────────────────────────
function PayerRow({ member, checked, amount, multiPayer, totalAmount, onToggle, onAmountChange }) {
  return (
    <div className="flex items-center gap-3 p-2.5 rounded-xl bg-gray-50 dark:bg-gray-800">
      <input type="checkbox" checked={checked} onChange={onToggle}
        className="w-4 h-4 accent-emerald-500 shrink-0" />
      <Avatar name={member.name} color={member.color} size="xs" />
      <span className="text-sm flex-1 text-gray-900 dark:text-gray-100">{member.name}</span>
      {multiPayer && checked && (
        <input
          type="number" min="0" step="0.01"
          value={amount}
          onChange={e => onAmountChange(e.target.value)}
          placeholder="0"
          className="w-24 text-right text-sm rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 px-2 py-1 focus:outline-none focus:ring-2 focus:ring-emerald-500"
        />
      )}
    </div>
  );
}

// ── Sub-component: Split row ───────────────────────────────────────────────
function SplitRow({ member, checked, value, splitMethod, perPerson, onToggle, onChange }) {
  const label = { percentage: '%', shares: 'shares', exact: '₹' }[splitMethod] || '';
  return (
    <div className="flex items-center gap-3 p-2.5 rounded-xl bg-gray-50 dark:bg-gray-800">
      {splitMethod !== 'personal' && (
        <input type="checkbox" checked={checked} onChange={onToggle}
          className="w-4 h-4 accent-emerald-500 shrink-0" />
      )}
      <Avatar name={member.name} color={member.color} size="xs" />
      <span className="text-sm flex-1 text-gray-900 dark:text-gray-100">{member.name}</span>
      {splitMethod === 'equal' && checked && (
        <span className="text-xs text-gray-500">{formatCurrency(perPerson)}</span>
      )}
      {['percentage', 'shares', 'exact'].includes(splitMethod) && checked && (
        <div className="flex items-center gap-1">
          <input
            type="number" min="0" step={splitMethod === 'percentage' ? '0.01' : '1'}
            value={value}
            onChange={e => onChange(e.target.value)}
            placeholder="0"
            className="w-20 text-right text-sm rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 px-2 py-1 focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
          <span className="text-xs text-gray-400 w-8">{label}</span>
        </div>
      )}
      {splitMethod === 'personal' && (
        <span className="text-xs text-emerald-600">All for this member</span>
      )}
    </div>
  );
}

export default function ExpenseForm({ open, onClose, onSubmit, initial = null, members = [], currency = 'INR' }) {
  const [form,   setForm]   = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  // Payer state: { [memberId]: { checked, amount } }
  const [payers, setPayers] = useState({});
  // Participant + split values: { [memberId]: { checked, value } }
  const [splits, setSplits] = useState({});
  // Personal expense: one selected member
  const [personalMember, setPersonalMember] = useState('');

  // Init state when members/initial change
  useEffect(() => {
    if (!open) return;
    const initPayers = Object.fromEntries(members.map(m => [m.id, { checked: false, amount: '' }]));
    const initSplits = Object.fromEntries(members.map(m => [m.id, { checked: true,  value: '' }]));

    if (initial) {
      setForm({ ...EMPTY_FORM, ...initial, amount: String(initial.amount), tags: (initial.tags || []).join(', ') });
      // Restore payers
      const ip = { ...initPayers };
      initial.paidBy.forEach(p => { ip[p.memberId] = { checked: true, amount: String(p.amount) }; });
      setPayers(ip);
      // Restore splits
      const is = Object.fromEntries(members.map(m => [m.id, { checked: false, value: '' }]));
      initial.splits.forEach(s => {
        is[s.memberId] = {
          checked: true,
          value: String(s.percentage ?? s.shares ?? s.amount ?? ''),
        };
      });
      setSplits(is);
      setPersonalMember(initial.splitMethod === 'personal' ? initial.participants[0] || '' : '');
    } else {
      setForm(EMPTY_FORM);
      setPayers({ ...initPayers, [members[0]?.id]: { checked: true, amount: '' } });
      setSplits(initSplits);
      setPersonalMember(members[0]?.id || '');
    }
    setErrors({});
  }, [open, members, initial]);

  const set = (k, v) => { setForm(f => ({ ...f, [k]: v })); setErrors(e => ({ ...e, [k]: '' })); };

  const amount = parseFloat(form.amount) || 0;
  const isMultiPayer = Object.values(payers).filter(p => p.checked).length > 1;

  // ── Per-person share (equal split preview) ─────────────────────────────
  const participants = Object.entries(splits).filter(([, v]) => v.checked).map(([id]) => id);
  const perPerson = participants.length > 0 ? amount / participants.length : 0;

  // ── Percentage / share totals ──────────────────────────────────────────
  const pctTotal   = Object.entries(splits).filter(([, v]) => v.checked).reduce((s, [, v]) => s + (parseFloat(v.value) || 0), 0);
  const shareTotal = Object.entries(splits).filter(([, v]) => v.checked).reduce((s, [, v]) => s + (parseFloat(v.value) || 0), 0);
  const exactTotal = Object.entries(splits).filter(([, v]) => v.checked).reduce((s, [, v]) => s + (parseFloat(v.value) || 0), 0);
  const paidTotal  = Object.values(payers).filter(p => p.checked).reduce((s, p) => s + (parseFloat(p.amount) || 0), 0);

  // ── Validation ─────────────────────────────────────────────────────────
  const validate = () => {
    const e = {};
    if (!form.title.trim())        e.title    = 'Title is required';
    if (!form.amount || amount <= 0) e.amount  = 'Amount must be greater than 0';
    if (!form.paidDate)             e.paidDate = 'Date is required';

    const checkedPayers = Object.entries(payers).filter(([, v]) => v.checked);
    if (!checkedPayers.length) { e.payers = 'Select at least one payer'; }
    else if (isMultiPayer) {
      if (Math.abs(paidTotal - amount) > 0.05)
        e.payers = `Paid total (${formatCurrency(paidTotal)}) must equal expense amount (${formatCurrency(amount)})`;
    }

    if (form.splitMethod === 'percentage') {
      if (Math.abs(pctTotal - 100) > 0.01)
        e.splits = `Percentages must total 100% (currently ${pctTotal.toFixed(1)}%)`;
    }
    if (form.splitMethod === 'exact') {
      if (Math.abs(exactTotal - amount) > 0.05)
        e.splits = `Exact amounts must total ${formatCurrency(amount)} (currently ${formatCurrency(exactTotal)})`;
    }
    if (form.splitMethod !== 'personal' && participants.length === 0) {
      e.splits = 'Select at least one participant';
    }
    if (form.splitMethod === 'personal' && !personalMember) {
      e.splits = 'Select the member for this personal expense';
    }
    return e;
  };

  // ── Build splits array ─────────────────────────────────────────────────
  const buildSplits = () => {
    if (form.splitMethod === 'personal') {
      return [{ memberId: personalMember, amount }];
    }
    const parts = Object.entries(splits).filter(([, v]) => v.checked).map(([id, v]) => ({ memberId: id, value: parseFloat(v.value) || 0 }));
    if (form.splitMethod === 'equal')      return calculateEqualSplit(amount, parts.map(p => p.memberId));
    if (form.splitMethod === 'percentage') return calculatePercentageSplit(amount, parts.map(p => ({ memberId: p.memberId, percentage: p.value })));
    if (form.splitMethod === 'shares')     return calculateShareSplit(amount, parts.map(p => ({ memberId: p.memberId, shares: p.value })));
    if (form.splitMethod === 'exact')      return parts.map(p => ({ memberId: p.memberId, amount: p.value }));
    return [];
  };

  // ── Build paidBy array ─────────────────────────────────────────────────
  const buildPaidBy = () => {
    const checkedPayers = Object.entries(payers).filter(([, v]) => v.checked);
    if (checkedPayers.length === 1) {
      return [{ memberId: checkedPayers[0][0], amount }];
    }
    return checkedPayers.map(([id, v]) => ({ memberId: id, amount: parseFloat(v.amount) || 0 }));
  };

  const handleSubmit = async (ev) => {
    ev.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setLoading(true);
    try {
      const splitsArr   = buildSplits();
      const paidByArr   = buildPaidBy();
      const participantIds = form.splitMethod === 'personal'
        ? [personalMember]
        : Object.entries(splits).filter(([, v]) => v.checked).map(([id]) => id);
      const tags = form.tags.split(',').map(t => t.trim()).filter(Boolean);

      await onSubmit({
        ...form,
        amount,
        title:    form.title.trim(),
        tags,
        splits:   splitsArr,
        paidBy:   paidByArr,
        participants: participantIds,
      });
      onClose();
    } finally { setLoading(false); }
  };

  const handleClose = () => { setErrors({}); onClose(); };

  // ── Payer helpers ──────────────────────────────────────────────────────
  const togglePayer = (id) => {
    setPayers(prev => {
      const current = prev[id];
      // If only one payer selected and unchecking, prevent
      const checkedCount = Object.values(prev).filter(p => p.checked).length;
      if (current.checked && checkedCount === 1) return prev;
      return { ...prev, [id]: { ...current, checked: !current.checked } };
    });
  };
  const setPayerAmount = (id, val) => setPayers(prev => ({ ...prev, [id]: { ...prev[id], amount: val } }));

  // ── Split helpers ──────────────────────────────────────────────────────
  const toggleParticipant = (id) => {
    setSplits(prev => {
      const checkedCount = Object.values(prev).filter(p => p.checked).length;
      if (prev[id].checked && checkedCount === 1) return prev;
      return { ...prev, [id]: { ...prev[id], checked: !prev[id].checked } };
    });
  };
  const setSplitValue = (id, val) => setSplits(prev => ({ ...prev, [id]: { ...prev[id], value: val } }));

  const selectAllParticipants  = () => setSplits(prev => Object.fromEntries(Object.entries(prev).map(([id, v]) => [id, { ...v, checked: true }])));
  const clearAllParticipants   = () => setSplits(prev => {
    const keys = Object.keys(prev);
    const next = Object.fromEntries(keys.map((id, i) => [id, { ...prev[id], checked: i === 0 }]));
    return next;
  });

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title={initial ? 'Edit Expense' : 'Add Expense'}
      size="lg"
      footer={
        <div className="flex justify-between items-center">
          <p className="text-sm text-gray-500">
            {form.splitMethod !== 'personal' && participants.length > 0 && form.splitMethod === 'equal' && amount > 0 &&
              `${formatCurrency(perPerson, currency)} per person`}
          </p>
          <div className="flex gap-3">
            <Button variant="secondary" onClick={handleClose}>Cancel</Button>
            <Button variant="gradient" onClick={handleSubmit} loading={loading}>
              {initial ? 'Save Changes' : 'Add Expense'}
            </Button>
          </div>
        </div>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Basic info */}
        <div className="grid sm:grid-cols-2 gap-3">
          <Input label="Title" required value={form.title} onChange={e => set('title', e.target.value)}
            placeholder="e.g. Hotel Booking" error={errors.title} />
          <Input label="Amount" required type="number" min="0" step="0.01"
            value={form.amount} onChange={e => set('amount', e.target.value)}
            placeholder="0.00" error={errors.amount}
            leftIcon={<span className="text-xs font-medium">₹</span>} />
        </div>

        <div className="grid sm:grid-cols-2 gap-3">
          <Select label="Category" value={form.category} onChange={e => set('category', e.target.value)}
            options={EXPENSE_CATEGORIES} placeholder={null} />
          <Input label="Date" type="date" required value={form.paidDate}
            onChange={e => set('paidDate', e.target.value)} error={errors.paidDate} />
        </div>

        <Textarea label="Description" value={form.description} onChange={e => set('description', e.target.value)}
          placeholder="Optional details…" rows={2} />

        {/* Paid by */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
              Paid By <span className="text-red-500">*</span>
            </label>
            <span className="text-xs text-gray-400">Select multiple for shared payment</span>
          </div>
          <div className="space-y-2 max-h-44 overflow-y-auto pr-1">
            {members.map(m => (
              <PayerRow key={m.id}
                member={m}
                checked={payers[m.id]?.checked || false}
                amount={payers[m.id]?.amount || ''}
                multiPayer={isMultiPayer}
                totalAmount={amount}
                onToggle={() => togglePayer(m.id)}
                onAmountChange={val => setPayerAmount(m.id, val)}
              />
            ))}
          </div>
          {isMultiPayer && (
            <div className={`text-xs mt-1 ${Math.abs(paidTotal - amount) < 0.05 ? 'text-emerald-600' : 'text-red-500'}`}>
              Paid: {formatCurrency(paidTotal, currency)} / {formatCurrency(amount, currency)}
            </div>
          )}
          {errors.payers && <p className="text-xs text-red-500 mt-1">{errors.payers}</p>}
        </div>

        {/* Split method */}
        <Select label="Split Method" value={form.splitMethod} onChange={e => set('splitMethod', e.target.value)}
          options={SPLIT_METHODS} placeholder={null} />

        {/* Advance toggle */}
        <label className="flex items-center gap-2 text-sm cursor-pointer">
          <input type="checkbox" checked={form.isAdvance} onChange={e => set('isAdvance', e.target.checked)}
            className="w-4 h-4 accent-amber-500" />
          <span className="text-gray-700 dark:text-gray-300">Mark as Advance Payment</span>
        </label>

        {/* Split section */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
              {form.splitMethod === 'personal' ? 'Personal Expense — For' : 'Split Among'}
            </label>
            {form.splitMethod !== 'personal' && (
              <div className="flex gap-2 text-xs text-emerald-600">
                <button type="button" onClick={selectAllParticipants}>All</button>
                <span>·</span>
                <button type="button" onClick={clearAllParticipants}>None</button>
              </div>
            )}
          </div>

          {form.splitMethod === 'personal' ? (
            <div className="space-y-2 max-h-44 overflow-y-auto pr-1">
              {members.map(m => (
                <div key={m.id}
                  onClick={() => setPersonalMember(m.id)}
                  className={`flex items-center gap-3 p-2.5 rounded-xl cursor-pointer transition-colors ${personalMember === m.id ? 'bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-700' : 'bg-gray-50 dark:bg-gray-800'}`}>
                  <Avatar name={m.name} color={m.color} size="xs" />
                  <span className="text-sm text-gray-900 dark:text-gray-100 flex-1">{m.name}</span>
                  {personalMember === m.id && <Badge color="emerald" size="sm">Selected</Badge>}
                </div>
              ))}
            </div>
          ) : (
            <div className="space-y-2 max-h-52 overflow-y-auto pr-1">
              {members.map(m => (
                <SplitRow key={m.id}
                  member={m}
                  checked={splits[m.id]?.checked || false}
                  value={splits[m.id]?.value || ''}
                  splitMethod={form.splitMethod}
                  perPerson={perPerson}
                  onToggle={() => toggleParticipant(m.id)}
                  onChange={val => setSplitValue(m.id, val)}
                />
              ))}
            </div>
          )}

          {/* Running totals */}
          {form.splitMethod === 'percentage' && (
            <div className={`text-xs mt-1 ${Math.abs(pctTotal - 100) < 0.01 ? 'text-emerald-600' : 'text-amber-500'}`}>
              Total: {pctTotal.toFixed(1)}% {Math.abs(pctTotal - 100) < 0.01 ? '✓' : `(needs to be 100%)`}
            </div>
          )}
          {form.splitMethod === 'exact' && amount > 0 && (
            <div className={`text-xs mt-1 ${Math.abs(exactTotal - amount) < 0.05 ? 'text-emerald-600' : 'text-amber-500'}`}>
              Total: {formatCurrency(exactTotal, currency)} / {formatCurrency(amount, currency)} {Math.abs(exactTotal - amount) < 0.05 ? '✓' : ''}
            </div>
          )}
          {form.splitMethod === 'shares' && amount > 0 && shareTotal > 0 && (
            <div className="text-xs mt-1 text-blue-500">
              {shareTotal} shares · {formatCurrency(amount / shareTotal, currency)} per share
            </div>
          )}
          {errors.splits && <p className="text-xs text-red-500 mt-1">{errors.splits}</p>}
        </div>

        {/* Notes & Tags */}
        <div className="grid sm:grid-cols-2 gap-3">
          <Textarea label="Notes" value={form.notes} onChange={e => set('notes', e.target.value)}
            placeholder="Any notes…" rows={2} />
          <Input label="Tags" value={form.tags} onChange={e => set('tags', e.target.value)}
            placeholder="food, hotel, shared (comma separated)" />
        </div>
      </form>
    </Modal>
  );
}
