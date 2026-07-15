import { useRef, useState } from 'react';
import { motion } from 'framer-motion';
import {
  MdSettings, MdDeleteForever,
  MdFileUpload, MdFileDownload, MdDownload, MdCheck,
} from 'react-icons/md';
import PageWrapper  from '../components/layout/PageWrapper';
import PageHeader   from '../components/layout/PageHeader';
import Button       from '../components/ui/Button';
import Select       from '../components/ui/Select';
import ConfirmModal from '../components/ui/ConfirmModal';
import { useApp }   from '../context/AppContext';
import { useTheme } from '../context/ThemeContext';
import { useToast } from '../context/ToastContext';
import { CURRENCIES } from '../constants';
import { exportJSON, importJSON } from '../utils/exportImport';
import { usePWAInstall } from '../hooks/usePWAInstall';

function Section({ title, icon, children }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-2xl p-6 shadow-sm"
    >
      <div className="flex items-center gap-2 mb-5 pb-4 border-b border-gray-100 dark:border-gray-800">
        <span className="text-emerald-600 dark:text-emerald-400">{icon}</span>
        <h3 className="font-semibold text-gray-900 dark:text-gray-100">{title}</h3>
      </div>
      {children}
    </motion.div>
  );
}

export default function SettingsPage() {
  const { settings, updateSettings, clearAllData, trips, members, expenses, setTrips, setMembers, setExpenses } = useApp();
  const { theme, toggleTheme }  = useTheme();
  const { toast } = useToast();
  const fileRef   = useRef(null);
  const { canInstall, install } = usePWAInstall();

  const [confirmClear, setConfirmClear] = useState(false);

  const handleImport = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const data = await importJSON(file);
      if (data.trips)    setTrips(data.trips);
      if (data.members)  setMembers(data.members);
      if (data.expenses) setExpenses(data.expenses);
      toast.success(`Imported ${data.trips?.length || 0} trips, ${data.expenses?.length || 0} expenses!`);
    } catch (err) {
      toast.error('Import failed: ' + err.message);
    }
    e.target.value = '';
  };

  const handleExport = () => {
    exportJSON({ trips, members, expenses, settings, exportedAt: new Date().toISOString() });
    toast.success('Backup downloaded!');
  };

  return (
    <PageWrapper>
      <PageHeader title="Settings" subtitle="Customize your SplitSync Pro experience" />

      <div className="max-w-2xl space-y-6">

        {/* Preferences */}
        <Section title="Preferences" icon={<MdSettings size={20} />}>
          <div className="space-y-4">
            <Select
              label="Default Currency"
              value={settings.currency}
              onChange={e => updateSettings({ currency: e.target.value })}
              options={CURRENCIES.map(c => ({ value: c.value, label: `${c.symbol} — ${c.label} (${c.value})` }))}
              placeholder={null}
            />
            <div>
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300 block mb-2">Theme</label>
              <div className="flex gap-3">
                {['light', 'dark'].map(t => (
                  <button
                    key={t}
                    onClick={() => { if (theme !== t) toggleTheme(); }}
                    className={[
                      'flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl border text-sm font-medium transition-all',
                      theme === t
                        ? 'bg-emerald-50 dark:bg-emerald-900/30 border-emerald-400 text-emerald-700 dark:text-emerald-300'
                        : 'border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800',
                    ].join(' ')}
                  >
                    {t === 'light' ? '☀️ Light' : '🌙 Dark'}
                    {theme === t && <MdCheck size={16} />}
                  </button>
                ))}
              </div>
            </div>
            {canInstall && 
              <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-800 rounded-xl">
                <div>
                  <p className="text-sm font-medium text-gray-900 dark:text-gray-100">Download App</p>
                  <p className="text-xs text-gray-500 mt-0.5">Use application without any internet connection</p>
                </div>
                <Button
                  variant="gradient"
                  onClick={install}
                  aria-label="Install App"
                  title="Install App"
                >
                  <MdDownload size={18}/>Install App
                </Button>
              </div>
            }
          </div>
        </Section>

        {/* Data management */}
        <Section title="Data Management" icon={<MdFileDownload size={20} />}>
          <div className="space-y-3">
            <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-800 rounded-xl">
              <div>
                <p className="text-sm font-medium text-gray-900 dark:text-gray-100">Export Backup</p>
                <p className="text-xs text-gray-500 mt-0.5">Download all trips, members and expenses as JSON</p>
              </div>
              <Button variant="secondary" size="sm" leftIcon={<MdFileDownload size={16} />} onClick={handleExport}>
                Export JSON
              </Button>
            </div>

            <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-800 rounded-xl">
              <div>
                <p className="text-sm font-medium text-gray-900 dark:text-gray-100">Import Backup</p>
                <p className="text-xs text-gray-500 mt-0.5">Restore from a previously exported JSON file</p>
              </div>
              <Button variant="secondary" size="sm" leftIcon={<MdFileUpload size={16} />}
                onClick={() => fileRef.current?.click()}>
                Import JSON
              </Button>
            </div>
            <input ref={fileRef} type="file" accept=".json" className="hidden" onChange={handleImport} />
          </div>
        </Section>

        {/* Danger zone */}
        <Section title="Danger Zone" icon={<MdDeleteForever size={20} />}>
          <div className="space-y-3">
            <div className="flex items-center justify-between p-4 bg-red-50 dark:bg-red-900/10 border border-red-100 dark:border-red-800 rounded-xl">
              <div>
                <p className="text-sm font-medium text-red-700 dark:text-red-400">Clear All Data</p>
                <p className="text-xs text-red-500 mt-0.5">Delete all trips, members and expenses permanently</p>
              </div>
              <Button variant="danger" size="sm" onClick={() => setConfirmClear(true)}>Clear All</Button>
            </div>
          </div>
        </Section>

        {/* App info */}
        <div className="text-center text-xs text-gray-400 dark:text-gray-600 space-y-1 py-4">
          <p>SplitSync Pro v1.0.0</p>
          <p>{trips.length} trips · {members.length} members · {expenses.length} expenses</p>
          <p>All data stored locally in your browser</p>
        </div>
      </div>

      <ConfirmModal
        open={confirmClear}
        onConfirm={() => { clearAllData(); setConfirmClear(false); toast.success('All data cleared.'); }}
        onCancel={() => setConfirmClear(false)}
        title="Clear All Data?"
        message="This will permanently delete every trip, member and expense. This cannot be undone."
      />
    </PageWrapper>
  );
}
