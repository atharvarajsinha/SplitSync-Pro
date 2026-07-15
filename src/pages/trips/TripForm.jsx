import { useState } from 'react';
import Modal from '../../components/ui/Modal';
import Input from '../../components/ui/Input';
import Select from '../../components/ui/Select';
import Textarea from '../../components/ui/Textarea';
import Button from '../../components/ui/Button';
import { TRIP_CATEGORIES, TRIP_STATUSES, CURRENCIES } from '../../constants';

const EMPTY = {
  name: '', description: '', category: 'vacation',
  currency: 'INR', startDate: '', endDate: '', status: 'active',
};

export default function TripForm({ open, onClose, onSubmit, initial = null }) {
  const [form, setForm]     = useState(initial ? { ...EMPTY, ...initial } : EMPTY);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const set = (key, val) => {
    setForm(f => ({ ...f, [key]: val }));
    if (errors[key]) setErrors(e => ({ ...e, [key]: '' }));
  };

  const validate = () => {
    const e = {};
    if (!form.name.trim())     e.name = 'Trip name is required';
    if (form.name.trim().length > 60) e.name = 'Name must be 60 characters or less';
    if (form.startDate && form.endDate && form.endDate < form.startDate)
      e.endDate = 'End date must be after start date';
    return e;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setLoading(true);
    try {
      await onSubmit({ ...form, name: form.name.trim() });
      onClose();
      setForm(EMPTY);
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => { setForm(initial || EMPTY); setErrors({}); onClose(); };

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title={initial ? 'Edit Trip' : 'Create New Trip'}
      size="md"
      footer={
        <div className="flex justify-end gap-3">
          <Button variant="secondary" onClick={handleClose}>Cancel</Button>
          <Button variant="gradient" onClick={handleSubmit} loading={loading}>
            {initial ? 'Save Changes' : 'Create Trip'}
          </Button>
        </div>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          label="Trip Name" required
          value={form.name}
          onChange={e => set('name', e.target.value)}
          placeholder="e.g. Goa Beach Trip"
          error={errors.name}
        />
        <Textarea
          label="Description"
          value={form.description}
          onChange={e => set('description', e.target.value)}
          placeholder="What's this trip about?"
          rows={2}
        />
        <div className="grid grid-cols-2 gap-3">
          <Select
            label="Category" required
            value={form.category}
            onChange={e => set('category', e.target.value)}
            options={TRIP_CATEGORIES}
            placeholder={null}
          />
          <Select
            label="Currency" required
            value={form.currency}
            onChange={e => set('currency', e.target.value)}
            options={CURRENCIES.map(c => ({ value: c.value, label: `${c.symbol} ${c.value}` }))}
            placeholder={null}
          />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Input
            label="Start Date"
            type="date"
            value={form.startDate}
            onChange={e => set('startDate', e.target.value)}
          />
          <Input
            label="End Date"
            type="date"
            value={form.endDate}
            onChange={e => set('endDate', e.target.value)}
            error={errors.endDate}
          />
        </div>
        {initial && (
          <Select
            label="Status"
            value={form.status}
            onChange={e => set('status', e.target.value)}
            options={TRIP_STATUSES}
            placeholder={null}
          />
        )}
      </form>
    </Modal>
  );
}
