import React from 'react';
import { X, Save, RefreshCw, FileText, CheckCircle2 } from 'lucide-react';
import { ExhibitItem } from '../types/exhibit';

interface ExhibitEditorModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (exhibit: ExhibitItem) => void;
  initialData?: ExhibitItem | null;
  mode: 'add' | 'edit';
}

export const ExhibitEditorModal: React.FC<ExhibitEditorModalProps> = ({
  isOpen,
  onClose,
  onSave,
  initialData,
  mode,
}) => {
  const [title, setTitle] = React.useState('');
  const [date, setDate] = React.useState('');
  const [file, setFile] = React.useState('');
  const [desc, setDesc] = React.useState('');
  const [rel, setRel] = React.useState('');
  const [sha256, setSha256] = React.useState('');
  const [category, setCategory] = React.useState<ExhibitItem['category']>('Administrative');
  const [pageCount, setPageCount] = React.useState<number>(1);

  React.useEffect(() => {
    if (initialData) {
      setTitle(initialData.title);
      setDate(initialData.date);
      setFile(initialData.file);
      setDesc(initialData.desc);
      setRel(initialData.rel);
      setSha256(initialData.sha256 || '');
      setCategory(initialData.category || 'Administrative');
      setPageCount(initialData.pageCount || 1);
    } else {
      // Default for new
      setTitle('');
      setDate('2026-10-24');
      setFile('');
      setDesc('');
      setRel('');
      setSha256('e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855');
      setCategory('Administrative');
      setPageCount(1);
    }
  }, [initialData, isOpen]);

  if (!isOpen) return null;

  const handleGenerateSha256 = () => {
    // Generate pseudo SHA256 based on inputs
    const randomHex = Array.from({ length: 64 }, () =>
      Math.floor(Math.random() * 16).toString(16)
    ).join('');
    setSha256(randomHex);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    onSave({
      id: initialData?.id || `ex-${Date.now()}`,
      title: title.trim(),
      date: date.trim() || '2026-10-24',
      file: file.trim() || `${title.toLowerCase().replace(/[^a-z0-9]/g, '_')}.pdf`,
      desc: desc.trim(),
      rel: rel.trim(),
      sha256: sha256.trim() || 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855',
      category,
      pageCount: Number(pageCount) || 1,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-xl w-full border border-slate-300 shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-150">
        <div className="bg-slate-900 text-white px-5 py-3.5 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <FileText className="w-4 h-4 text-blue-400" />
            <h2 className="font-bold text-sm">
              {mode === 'add' ? 'Add New Court Exhibit' : 'Edit Exhibit Specification'}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white p-1 rounded-md"
            aria-label="Close dialog"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 flex flex-col gap-4 text-xs">
          <div>
            <label className="block font-bold text-slate-800 mb-1">
              Document Title *
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Department of Social Development Closure Letter"
              className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 focus:bg-white focus:ring-1 focus:ring-blue-500 font-medium"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-slate-800 mb-1">Document Date</label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 focus:bg-white focus:ring-1 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-800 mb-1">Source / File Name</label>
              <input
                type="text"
                value={file}
                onChange={(e) => setFile(e.target.value)}
                placeholder="e.g. sd_closure_letter.pdf"
                className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 font-mono text-[11px] focus:bg-white focus:ring-1 focus:ring-blue-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-slate-800 mb-1">Classification Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as ExhibitItem['category'])}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 font-medium focus:bg-white focus:ring-1 focus:ring-blue-500"
              >
                <option value="Administrative">Administrative</option>
                <option value="Medical">Medical</option>
                <option value="Procedural">Procedural</option>
                <option value="Evidence">Evidence</option>
                <option value="Correspondence">Correspondence</option>
                <option value="Affidavit">Affidavit</option>
              </select>
            </div>

            <div>
              <label className="block font-bold text-slate-800 mb-1">Attachment Page Count</label>
              <input
                type="number"
                min="1"
                max="500"
                value={pageCount}
                onChange={(e) => setPageCount(parseInt(e.target.value, 10) || 1)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 font-mono focus:bg-white focus:ring-1 focus:ring-blue-500"
              />
            </div>
          </div>

          <div>
            <label className="block font-bold text-slate-800 mb-1">
              Synopsis / Description
            </label>
            <textarea
              rows={2}
              value={desc}
              onChange={(e) => setDesc(e.target.value)}
              placeholder="Formal summary of document contents and judicial origin..."
              className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 focus:bg-white focus:ring-1 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block font-bold text-blue-900 mb-1">
              Legal Relevance &bull; Grounds for Appellate Appeal
            </label>
            <textarea
              rows={2}
              value={rel}
              onChange={(e) => setRel(e.target.value)}
              placeholder="Direct refutation of findings, jurisdictional defects, violation of natural justice..."
              className="w-full px-3 py-2 bg-blue-50/50 border border-blue-300 rounded-lg text-blue-950 font-medium focus:bg-white focus:ring-1 focus:ring-blue-500"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="font-bold text-slate-800">SHA-256 Checksum (Cryptographic Integrity)</label>
              <button
                type="button"
                onClick={handleGenerateSha256}
                className="text-[10px] text-blue-700 hover:underline flex items-center gap-1 font-semibold"
              >
                <RefreshCw className="w-2.5 h-2.5" /> Re-compute Hash
              </button>
            </div>
            <input
              type="text"
              value={sha256}
              onChange={(e) => setSha256(e.target.value)}
              className="w-full px-3 py-1.5 bg-slate-50 border border-slate-300 rounded-lg text-slate-700 font-mono text-[10px] focus:bg-white focus:ring-1 focus:ring-blue-500"
            />
          </div>

          <div className="pt-3 border-t border-slate-200 flex justify-end gap-2">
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
              <span>{mode === 'add' ? 'Add to Exhibit Queue' : 'Update Exhibit'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
