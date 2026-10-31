import React from 'react';
import { X, Save, Settings, ShieldCheck, RotateCcw } from 'lucide-react';
import { JuratSettings } from '../types/exhibit';
import { INITIAL_JURAT_SETTINGS } from '../data/default-exhibits';

interface JuratSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: JuratSettings;
  onSave: (updated: JuratSettings) => void;
}

export const JuratSettingsModal: React.FC<JuratSettingsModalProps> = ({
  isOpen,
  onClose,
  settings,
  onSave,
}) => {
  const [form, setForm] = React.useState<JuratSettings>(settings);

  React.useEffect(() => {
    setForm(settings);
  }, [settings, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(form);
    onClose();
  };

  const handleReset = () => {
    setForm(INITIAL_JURAT_SETTINGS);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-xl w-full border border-slate-300 shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-150">
        <div className="bg-slate-900 text-white px-5 py-3.5 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Settings className="w-4 h-4 text-blue-400" />
            <h2 className="font-bold text-sm">
              Court Commissioning &amp; Jurat Configuration
            </h2>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white p-1 rounded-md"
            aria-label="Close settings"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 flex flex-col gap-4 text-xs">
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 text-blue-900 flex items-start gap-2.5">
            <ShieldCheck className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
            <div>
              <span className="font-bold">Rule 39.01(5) Single Master Jurat Framework:</span>
              <p className="text-[11px] text-blue-800 mt-0.5">
                Practice Direction AA-16 authorizes a single commissioner jurat on the Master Exhibit Booklet cover to validate all sequential exhibits without repetitive commissioning.
              </p>
            </div>
          </div>

          <div>
            <label className="block font-bold text-slate-800 mb-1">Deponent Full Legal Name</label>
            <input
              type="text"
              required
              value={form.deponentName}
              onChange={(e) => setForm({ ...form, deponentName: e.target.value })}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 font-bold focus:bg-white focus:ring-1 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block font-bold text-slate-800 mb-1">Deponent Address &amp; Contact</label>
            <input
              type="text"
              value={form.deponentAddress}
              onChange={(e) => setForm({ ...form, deponentAddress: e.target.value })}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 focus:bg-white focus:ring-1 focus:ring-blue-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-slate-800 mb-1">Appeal File Number</label>
              <input
                type="text"
                value={form.appealFileNo}
                onChange={(e) => setForm({ ...form, appealFileNo: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 font-mono font-medium focus:bg-white focus:ring-1 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-800 mb-1">King&apos;s Bench Court File Number</label>
              <input
                type="text"
                value={form.courtFileNo}
                onChange={(e) => setForm({ ...form, courtFileNo: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 font-mono font-medium focus:bg-white focus:ring-1 focus:ring-blue-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2">
            <div>
              <label className="block font-bold text-slate-800 mb-1">Swearing Day</label>
              <input
                type="text"
                value={form.swearingDay}
                onChange={(e) => setForm({ ...form, swearingDay: e.target.value })}
                placeholder="e.g. 30"
                className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 focus:bg-white focus:ring-1 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-800 mb-1">Month</label>
              <input
                type="text"
                value={form.swearingMonth}
                onChange={(e) => setForm({ ...form, swearingMonth: e.target.value })}
                placeholder="e.g. October"
                className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 focus:bg-white focus:ring-1 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-800 mb-1">Year</label>
              <input
                type="text"
                value={form.swearingYear}
                onChange={(e) => setForm({ ...form, swearingYear: e.target.value })}
                placeholder="e.g. 2026"
                className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 focus:bg-white focus:ring-1 focus:ring-blue-500"
              />
            </div>
          </div>

          <div>
            <label className="block font-bold text-slate-800 mb-1">Commissioner Title &amp; Jurisdiction</label>
            <input
              type="text"
              value={form.commissionerTitle}
              onChange={(e) => setForm({ ...form, commissionerTitle: e.target.value })}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 focus:bg-white focus:ring-1 focus:ring-blue-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-slate-800 mb-1">Governing Rule</label>
              <input
                type="text"
                value={form.governingRule}
                onChange={(e) => setForm({ ...form, governingRule: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 focus:bg-white focus:ring-1 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-800 mb-1">Practice Direction Directive</label>
              <input
                type="text"
                value={form.practiceDirection}
                onChange={(e) => setForm({ ...form, practiceDirection: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 focus:bg-white focus:ring-1 focus:ring-blue-500"
              />
            </div>
          </div>

          <div className="flex items-center gap-2 pt-1">
            <input
              type="checkbox"
              id="includeSha256"
              checked={form.includeSha256InStamp}
              onChange={(e) => setForm({ ...form, includeSha256InStamp: e.target.checked })}
              className="rounded text-blue-600 focus:ring-blue-500 w-4 h-4 cursor-pointer"
            />
            <label htmlFor="includeSha256" className="text-slate-800 font-medium cursor-pointer">
              Include cryptographic SHA-256 hash in every Exhibit Tab Stamp block
            </label>
          </div>

          <div className="pt-3 border-t border-slate-200 flex items-center justify-between">
            <button
              type="button"
              onClick={handleReset}
              className="text-slate-600 hover:text-slate-900 flex items-center gap-1 font-semibold"
            >
              <RotateCcw className="w-3 h-3" /> Reset to Court Defaults
            </button>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-lg font-semibold text-slate-600 hover:bg-slate-100"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-5 py-2 rounded-lg font-semibold bg-blue-600 hover:bg-blue-500 text-white shadow-sm"
              >
                <Save className="w-3.5 h-3.5" />
                <span>Save Jurat Configuration</span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
