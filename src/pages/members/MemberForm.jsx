import { useState } from 'react';
import Modal    from '../../components/ui/Modal';
import Input    from '../../components/ui/Input';
import Select   from '../../components/ui/Select';
import Textarea from '../../components/ui/Textarea';
import Button   from '../../components/ui/Button';
import Avatar   from '../../components/ui/Avatar';
import { MEMBER_ROLES, AVATAR_COLORS } from '../../constants';

const EMPTY = { name: '', email: '', phone: '', role: 'member', color: AVATAR_COLORS[0], notes: '' };

export default function MemberForm({ open, onClose, onSubmit, initial = null, existingNames = [] }) {
  const [form,   setForm]   = useState(initial ? { ...EMPTY, ...initial } : EMPTY);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const set = (key, val) => { setForm(f => ({ ...f, [key]: val })); setErrors(e => ({ ...e, [key]: '' })); };

  const validate = () => {
    const e = {};
    if (!form.name.trim()) { e.name = 'Name is required'; }
    else if (form.name.trim().length > 40) { e.name = 'Name too long'; }
    else {
      const dupes = existingNames.filter(n => n !== initial?.name);
      if (dupes.map(n => n.toLowerCase()).includes(form.name.trim().toLowerCase()))
        e.name = 'A member with this name already exists in this trip';
    }
    if (form.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email = 'Invalid email address';
    return e;
  };

  const handleSubmit = async (ev) => {
    ev.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setLoading(true);
    try {
      await onSubmit({ ...form, name: form.name.trim() });
      onClose();
      setForm(EMPTY);
    } finally { setLoading(false); }
  };

  const handleClose = () => { setForm(initial || EMPTY); setErrors({}); onClose(); };

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title={initial ? 'Edit Member' : 'Add Member'}
      size="sm"
      footer={
        <div className="flex justify-end gap-3">
          <Button variant="secondary" onClick={handleClose}>Cancel</Button>
          <Button variant="gradient" onClick={handleSubmit} loading={loading}>
            {initial ? 'Save Changes' : 'Add Member'}
          </Button>
        </div>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Preview */}
        <div className="flex justify-center">
          <Avatar name={form.name || '?'} color={form.color} size="xl" />
        </div>

        <Input label="Name" required value={form.name} onChange={e => set('name', e.target.value)}
          placeholder="e.g. John" error={errors.name} />

        <Input label="Email" type="email" value={form.email} onChange={e => set('email', e.target.value)}
          placeholder="john@example.com" error={errors.email} />

        <Input label="Phone" type="tel" value={form.phone} onChange={e => set('phone', e.target.value)}
          placeholder="+91 98765 43210" />

        <Select label="Role" value={form.role} onChange={e => set('role', e.target.value)}
          options={MEMBER_ROLES} placeholder={null} />

        {/* Color picker */}
        <div>
          <label className="text-sm font-medium text-gray-700 dark:text-gray-300 block mb-2">Color</label>
          <div className="flex flex-wrap gap-2">
            {AVATAR_COLORS.map(c => (
              <button
                key={c} type="button"
                onClick={() => set('color', c)}
                className={`w-8 h-8 rounded-full transition-transform ${form.color === c ? 'ring-2 ring-offset-2 ring-gray-400 scale-110' : 'hover:scale-105'}`}
                style={{ backgroundColor: c }}
              />
            ))}
          </div>
        </div>

        <Textarea label="Notes" value={form.notes} onChange={e => set('notes', e.target.value)}
          placeholder="Any notes about this member…" rows={2} />
      </form>
    </Modal>
  );
}
