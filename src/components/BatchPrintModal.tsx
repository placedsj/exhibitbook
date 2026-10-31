import React from 'react';
import {
  Printer,
  X,
  CheckSquare,
  Square,
  CheckCircle2,
  FileText,
  Layers,
  Sparkles,
  Download,
  AlertCircle,
  Eye,
} from 'lucide-react';
import { ExhibitItem, JurisdictionOption, JuratSettings } from '../types/exhibit';
import { getBatesNumber, getTabLetter, calculateBatchTotalPages } from '../utils/exhibit-logic';

interface BatchPrintModalProps {
  isOpen: boolean;
  onClose: () => void;
  exhibits: ExhibitItem[];
  jurisdiction: JurisdictionOption;
  settings: JuratSettings;
  selectedIds: string[];
  onToggleSelect: (id: string) => void;
  onSelectAll: () => void;
  onClearAll: () => void;
  onSelectCategory: (category: string) => void;
  includeCover: boolean;
  setIncludeCover: (val: boolean) => void;
  includeToc: boolean;
  setIncludeToc: (val: boolean) => void;
  pageNumberingMode: 'master' | 'continuous';
  setPageNumberingMode: (val: 'master' | 'continuous') => void;
  onConfirmPrint: () => void;
  onDownloadBatchPdf: () => void;
  isGeneratingBatchPdf?: boolean;
  onPreviewBatch: () => void;
  onExportBatchMarkdown: () => void;
}

export const BatchPrintModal: React.FC<BatchPrintModalProps> = ({
  isOpen,
  onClose,
  exhibits,
  jurisdiction,
  settings,
  selectedIds,
  onToggleSelect,
  onSelectAll,
  onClearAll,
  onSelectCategory,
  includeCover,
  setIncludeCover,
  includeToc,
  setIncludeToc,
  pageNumberingMode,
  setPageNumberingMode,
  onConfirmPrint,
  onDownloadBatchPdf,
  isGeneratingBatchPdf,
  onPreviewBatch,
  onExportBatchMarkdown,
}) => {
  if (!isOpen) return null;

  const prefix = settings.batesPrefixOverride || jurisdiction.prefix;
  const selectedCount = selectedIds.length;
  const totalSheetsToPrint = calculateBatchTotalPages(selectedCount, includeCover, includeToc);

  const categories = ['Medical', 'Administrative', 'Procedural', 'Evidence', 'Correspondence'];

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5">
      <div className="bg-white rounded-2xl max-w-2xl w-full border border-slate-300 shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-150 flex flex-col max-h-[92vh]">
        {/* Modal Header */}
        <div className="bg-slate-900 text-white px-5 py-3.5 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center text-white">
              <Printer className="w-4 h-4" />
            </div>
            <div>
              <h2 className="font-bold text-sm tracking-tight flex items-center gap-2">
                <span>Batch Print Utility &amp; Excerpt Compiler</span>
                <span className="text-[11px] font-mono bg-blue-950 text-blue-300 px-2 py-0.5 rounded border border-blue-700/60">
                  {selectedCount} of {exhibits.length} Selected
                </span>
              </h2>
              <p className="text-[11px] text-slate-400">
                Select targeted exhibits to print or save to PDF without printing the entire master record.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white p-1 rounded-md"
            aria-label="Close dialog"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body - Scrollable */}
        <div className="p-5 overflow-y-auto flex-1 flex flex-col gap-4 text-xs">
          {/* Quick Filter Selection Bar */}
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-3">
            <div className="flex items-center justify-between flex-wrap gap-2 mb-2">
              <span className="font-bold text-slate-800 text-[11px] flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                Quick Selection Filters:
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={onSelectAll}
                  className="px-2 py-1 rounded bg-slate-200 hover:bg-slate-300 text-slate-800 font-semibold text-[10px]"
                >
                  Select All
                </button>
                <button
                  type="button"
                  onClick={onClearAll}
                  className="px-2 py-1 rounded bg-slate-200 hover:bg-slate-300 text-slate-800 font-semibold text-[10px]"
                >
                  Clear All
                </button>
              </div>
            </div>

            <div className="flex flex-wrap gap-1">
              <span className="text-[10px] text-slate-500 py-0.5 self-center mr-1">Categories:</span>
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => onSelectCategory(cat)}
                  className="text-[10px] font-medium px-2 py-0.5 rounded bg-white hover:bg-blue-50 border border-slate-300 text-slate-700 hover:text-blue-700 hover:border-blue-400 transition-colors"
                >
                  + {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Exhibits Checklist */}
          <div>
            <div className="flex items-center justify-between mb-1.5 font-bold text-slate-800">
              <span>Choose Exhibits for Batch Print:</span>
              <span className="text-slate-500 font-normal text-[11px]">
                Click individual items to toggle
              </span>
            </div>

            <div className="border border-slate-200 rounded-xl max-h-60 overflow-y-auto divide-y divide-slate-100 bg-slate-50/50">
              {exhibits.map((ex, idx) => {
                const tab = getTabLetter(idx);
                const bates = getBatesNumber(prefix, idx);
                const isChecked = selectedIds.includes(ex.id);

                return (
                  <label
                    key={ex.id}
                    className={`flex items-start gap-3 p-2.5 cursor-pointer hover:bg-slate-100 transition-colors ${
                      isChecked ? 'bg-blue-50/60' : ''
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={isChecked}
                      onChange={() => onToggleSelect(ex.id)}
                      className="mt-1 w-4 h-4 rounded text-blue-600 focus:ring-blue-500 cursor-pointer"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-bold text-slate-900">
                          Tab {tab}:
                        </span>
                        <span className="font-semibold text-slate-800 truncate" title={ex.title}>
                          {ex.title}
                        </span>
                        <span className="font-mono text-[10px] bg-slate-200 px-1.5 py-0.2 rounded text-slate-700 font-semibold">
                          {bates}
                        </span>
                        {ex.category && (
                          <span className="text-[9px] px-1.5 py-0.2 bg-slate-200 text-slate-700 rounded font-medium">
                            {ex.category}
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] text-slate-500 truncate mt-0.5">
                        {ex.date} &bull; <code>{ex.file}</code> &bull; {ex.rel}
                      </div>
                    </div>
                  </label>
                );
              })}
            </div>
          </div>

          {/* Compilation Inclusions & Pagination Options */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
            {/* Section 1: Inclusions */}
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 flex flex-col gap-2">
              <span className="font-bold text-slate-800 text-[11px] block border-b border-slate-200 pb-1">
                Ancillary Pages
              </span>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={includeCover}
                  onChange={(e) => setIncludeCover(e.target.checked)}
                  className="rounded text-blue-600 focus:ring-blue-500 w-4 h-4 cursor-pointer"
                />
                <span className="text-slate-800 font-medium">
                  Include Cover &amp; Master Jurat (Page 1)
                </span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={includeToc}
                  onChange={(e) => setIncludeToc(e.target.checked)}
                  className="rounded text-blue-600 focus:ring-blue-500 w-4 h-4 cursor-pointer"
                />
                <span className="text-slate-800 font-medium">
                  Include Filtered Table of Contents (Page 2)
                </span>
              </label>
            </div>

            {/* Section 2: Pagination Mode */}
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 flex flex-col gap-2">
              <span className="font-bold text-slate-800 text-[11px] block border-b border-slate-200 pb-1">
                Footer Page Numbering
              </span>
              <label className="flex items-start gap-2 cursor-pointer">
                <input
                  type="radio"
                  name="pageNumbering"
                  value="master"
                  checked={pageNumberingMode === 'master'}
                  onChange={() => setPageNumberingMode('master')}
                  className="mt-0.5 text-blue-600 focus:ring-blue-500 cursor-pointer"
                />
                <div>
                  <div className="font-semibold text-slate-900">Original Master Page Numbers</div>
                  <div className="text-[10px] text-slate-500">
                    Preserves original Master Booklet citation (e.g. &ldquo;Page 5 of 9&rdquo;)
                  </div>
                </div>
              </label>

              <label className="flex items-start gap-2 cursor-pointer">
                <input
                  type="radio"
                  name="pageNumbering"
                  value="continuous"
                  checked={pageNumberingMode === 'continuous'}
                  onChange={() => setPageNumberingMode('continuous')}
                  className="mt-0.5 text-blue-600 focus:ring-blue-500 cursor-pointer"
                />
                <div>
                  <div className="font-semibold text-slate-900">Continuous Excerpt Numbering</div>
                  <div className="text-[10px] text-slate-500">
                    Re-sequences as standalone bundle (e.g. &ldquo;Page 1 of {totalSheetsToPrint}&rdquo;)
                  </div>
                </div>
              </label>
            </div>
          </div>

          {/* Total Print Calculation Banner */}
          <div className="bg-blue-50 border border-blue-200 rounded-xl p-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-blue-600 shrink-0" />
              <div>
                <span className="font-bold text-blue-950">
                  Ready to Print: {totalSheetsToPrint} Total Sheet{totalSheetsToPrint !== 1 ? 's' : ''}
                </span>
                <p className="text-[11px] text-blue-800">
                  {includeCover ? 'Cover (1) + ' : ''}
                  {includeToc ? 'Index (1) + ' : ''}
                  {selectedCount} Exhibit Sheet{selectedCount !== 1 ? 's' : ''}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onExportBatchMarkdown}
                disabled={selectedCount === 0}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-white hover:bg-slate-100 text-slate-700 border border-slate-300 disabled:opacity-50"
                title="Download Markdown schedule of selected exhibits"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export Excerpt Schedule</span>
              </button>
            </div>
          </div>

          {selectedCount === 0 && (
            <div className="flex items-center gap-2 text-amber-800 bg-amber-50 border border-amber-200 p-2.5 rounded-lg text-xs font-medium">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>Please select at least 1 exhibit to print.</span>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="bg-slate-100 border-t border-slate-200 px-5 py-3 flex items-center justify-between shrink-0 flex-wrap gap-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-lg font-semibold text-slate-600 hover:bg-slate-200 text-xs"
          >
            Cancel
          </button>

          <div className="flex items-center gap-2 flex-wrap">
            <button
              type="button"
              onClick={() => {
                onPreviewBatch();
                onClose();
              }}
              disabled={selectedCount === 0}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg font-semibold bg-slate-800 hover:bg-slate-700 text-white text-xs disabled:opacity-40"
            >
              <Eye className="w-3.5 h-3.5" />
              <span>Preview</span>
            </button>

            <button
              type="button"
              onClick={onDownloadBatchPdf}
              disabled={selectedCount === 0 || isGeneratingBatchPdf}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg font-semibold bg-emerald-700 hover:bg-emerald-600 text-white shadow-sm text-xs disabled:opacity-40"
              title="Download true PDF binary directly"
            >
              {isGeneratingBatchPdf ? (
                <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <Download className="w-3.5 h-3.5" />
              )}
              <span>{isGeneratingBatchPdf ? 'Generating PDF...' : 'Download Batch .PDF'}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                onConfirmPrint();
                onClose();
              }}
              disabled={selectedCount === 0}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg font-semibold bg-blue-600 hover:bg-blue-500 text-white shadow-sm text-xs disabled:opacity-40"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Browser Print ({totalSheetsToPrint} Pgs)</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
