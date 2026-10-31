import React from 'react';
import {
  FileText,
  Search,
  ArrowUp,
  ArrowDown,
  Trash2,
  Edit2,
  Copy,
  Plus,
  Sparkles,
  ExternalLink,
  Check,
  Shield,
  FileCheck2,
} from 'lucide-react';
import { ExhibitItem, JurisdictionOption } from '../types/exhibit';
import { getBatesNumber, getTabLetter, generateBatesCitation } from '../utils/exhibit-logic';
import { QUICK_EVIDENCE_PRESETS } from '../data/default-exhibits';

interface ExhibitQueueProps {
  exhibits: ExhibitItem[];
  jurisdiction: JurisdictionOption;
  batesPrefixOverride?: string;
  selectedId: string | null;
  selectedIds: string[];
  onToggleSelect: (id: string) => void;
  onOpenBatchModal: () => void;
  onSelectExhibit: (id: string, index: number) => void;
  onMoveUp: (index: number) => void;
  onMoveDown: (index: number) => void;
  onEdit: (exhibit: ExhibitItem) => void;
  onDelete: (id: string) => void;
  onDuplicate: (exhibit: ExhibitItem) => void;
  onQuickAdd: (preset: (typeof QUICK_EVIDENCE_PRESETS)[0]) => void;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  selectedCategory: string;
  onCategoryChange: (cat: string) => void;
}

export const ExhibitQueue: React.FC<ExhibitQueueProps> = ({
  exhibits,
  jurisdiction,
  batesPrefixOverride,
  selectedId,
  selectedIds,
  onToggleSelect,
  onOpenBatchModal,
  onSelectExhibit,
  onMoveUp,
  onMoveDown,
  onEdit,
  onDelete,
  onDuplicate,
  onQuickAdd,
  searchQuery,
  onSearchChange,
  selectedCategory,
  onCategoryChange,
}) => {
  const [copiedId, setCopiedId] = React.useState<string | null>(null);

  const prefix = batesPrefixOverride || jurisdiction.prefix;
  const categories = ['ALL', 'Medical', 'Administrative', 'Procedural', 'Evidence', 'Correspondence'];

  const filteredExhibits = exhibits.filter((item, idx) => {
    const tab = getTabLetter(idx).toLowerCase();
    const matchesCategory = selectedCategory === 'ALL' || item.category === selectedCategory;
    if (!matchesCategory) return false;
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      item.title.toLowerCase().includes(q) ||
      item.desc.toLowerCase().includes(q) ||
      item.file.toLowerCase().includes(q) ||
      item.rel.toLowerCase().includes(q) ||
      tab.includes(q)
    );
  });

  const handleCopyCitation = (e: React.MouseEvent, ex: ExhibitItem, idx: number) => {
    e.stopPropagation();
    const tab = getTabLetter(idx);
    const bates = getBatesNumber(prefix, idx);
    const citation = generateBatesCitation(tab, bates, ex.title);
    navigator.clipboard.writeText(citation);
    setCopiedId(ex.id);
    setTimeout(() => setCopiedId(null), 1800);
  };

  return (
    <aside className="no-print flex flex-col gap-4">
      {/* Active Queue Card */}
      <div className="bg-white border border-slate-300 rounded-xl p-4 shadow-xs">
        <div className="flex items-center justify-between pb-2.5 mb-3 border-b border-slate-200">
          <div>
            <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <span>Active Exhibit Queue</span>
              <span className="bg-slate-900 text-white text-xs px-2 py-0.5 rounded-full font-mono">
                {exhibits.length}
              </span>
            </h2>
            <p className="text-[11px] text-slate-500 mt-0.5">
              Rule 39.01(5) single jurat framework • Continuous Bates
            </p>
          </div>
          <span className="text-[10px] uppercase font-semibold text-blue-700 bg-blue-50 border border-blue-200 px-2 py-0.5 rounded">
            {jurisdiction.code}
          </span>
        </div>

        {/* Search Input */}
        <div className="relative mb-2.5">
          <Search className="w-3.5 h-3.5 absolute left-2.5 top-2.5 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search exhibits by title, date, or file..."
            className="w-full pl-8 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-300 rounded-lg text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:bg-white transition-all"
          />
        </div>

        {/* Category Filters */}
        <div className="flex flex-wrap gap-1 mb-3">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => onCategoryChange(cat)}
              className={`text-[10px] font-medium px-2 py-0.5 rounded transition-colors ${
                selectedCategory === cat
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Batch Selection Action Bar if items selected */}
        <div className="flex items-center justify-between bg-blue-50/80 border border-blue-200 rounded-lg p-2 mb-3">
          <div className="flex items-center gap-1.5 text-xs text-blue-950 font-medium">
            <span className="font-bold">{selectedIds.length}</span>
            <span>of {exhibits.length} selected</span>
          </div>
          <button
            onClick={onOpenBatchModal}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-blue-600 hover:bg-blue-500 text-white font-semibold text-[11px] shadow-xs transition-colors"
          >
            <span>Batch Print Utility</span>
          </button>
        </div>

        {/* Queue Items List */}
        <div className="flex flex-col gap-2 max-h-[440px] overflow-y-auto pr-1">
          {filteredExhibits.length === 0 ? (
            <div className="text-center py-8 text-slate-400 text-xs">
              No exhibits match your search filter.
            </div>
          ) : (
            filteredExhibits.map((ex) => {
              const actualIdx = exhibits.findIndex((item) => item.id === ex.id);
              const tab = getTabLetter(actualIdx);
              const bates = getBatesNumber(prefix, actualIdx);
              const isSelected = selectedId === ex.id;
              const isChecked = selectedIds.includes(ex.id);

              return (
                <div
                  key={ex.id}
                  onClick={() => onSelectExhibit(ex.id, actualIdx)}
                  className={`group relative border rounded-lg p-2.5 cursor-pointer transition-all ${
                    isSelected
                      ? 'bg-blue-50/80 border-blue-500 ring-1 ring-blue-500/20 shadow-xs'
                      : 'bg-slate-50 hover:bg-slate-100/90 border-slate-200'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-start gap-2.5 flex-1 min-w-0">
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={(e) => {
                          e.stopPropagation();
                          onToggleSelect(ex.id);
                        }}
                        onClick={(e) => e.stopPropagation()}
                        className="mt-0.5 w-4 h-4 rounded text-blue-600 focus:ring-blue-500 cursor-pointer shrink-0"
                        title="Include in Batch Print"
                      />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="font-bold text-xs text-slate-900">
                            Tab {tab}:
                          </span>
                          <span className="font-semibold text-xs text-slate-800 truncate" title={ex.title}>
                            {ex.title}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 mt-1 text-[11px] text-slate-500">
                          <span>{ex.date}</span>
                          <span>•</span>
                          <span className="truncate max-w-[140px] font-mono text-[10px] bg-slate-200/70 px-1 rounded text-slate-700" title={ex.file}>
                            {ex.file}
                          </span>
                          {ex.category && (
                            <span className="text-[9px] px-1 py-0.2 bg-slate-200 text-slate-700 rounded font-medium">
                              {ex.category}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-col items-end gap-1.5 shrink-0">
                      <span className="font-mono text-[10px] bg-slate-900 text-white font-bold px-1.5 py-0.5 rounded shadow-2xs">
                        {bates}
                      </span>
                    </div>
                  </div>

                  {/* Action Bar on Item */}
                  <div className="mt-2 pt-2 border-t border-slate-200/70 flex items-center justify-between text-[11px]">
                    <div className="flex items-center gap-1">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onMoveUp(actualIdx);
                        }}
                        disabled={actualIdx === 0}
                        className="p-1 rounded hover:bg-slate-200 text-slate-600 disabled:opacity-30 disabled:cursor-not-allowed"
                        title="Move Tab Up"
                        aria-label={`Move Tab ${tab} Up`}
                      >
                        <ArrowUp className="w-3 h-3" />
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onMoveDown(actualIdx);
                        }}
                        disabled={actualIdx === exhibits.length - 1}
                        className="p-1 rounded hover:bg-slate-200 text-slate-600 disabled:opacity-30 disabled:cursor-not-allowed"
                        title="Move Tab Down"
                        aria-label={`Move Tab ${tab} Down`}
                      >
                        <ArrowDown className="w-3 h-3" />
                      </button>
                      <button
                        onClick={(e) => handleCopyCitation(e, ex, actualIdx)}
                        className="p-1 rounded hover:bg-slate-200 text-slate-600 inline-flex items-center gap-1"
                        title="Copy Legal Citation to Clipboard"
                        aria-label={`Copy citation for Tab ${tab}`}
                      >
                        {copiedId === ex.id ? (
                          <Check className="w-3 h-3 text-emerald-600" />
                        ) : (
                          <Copy className="w-3 h-3" />
                        )}
                        <span className="text-[10px]">{copiedId === ex.id ? 'Copied' : 'Cite'}</span>
                      </button>
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onEdit(ex);
                        }}
                        className="p-1 rounded hover:bg-slate-200 text-blue-700"
                        title="Edit Exhibit Details"
                        aria-label={`Edit Tab ${tab}`}
                      >
                        <Edit2 className="w-3 h-3" />
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onDuplicate(ex);
                        }}
                        className="p-1 rounded hover:bg-slate-200 text-slate-600"
                        title="Duplicate Exhibit"
                        aria-label={`Duplicate Tab ${tab}`}
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onDelete(ex.id);
                        }}
                        className="p-1 rounded hover:bg-red-100 text-red-600"
                        title="Remove Exhibit"
                        aria-label={`Delete Tab ${tab}`}
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Quick Add Key Evidence Card */}
      <div className="bg-white border border-slate-300 rounded-xl p-4 shadow-xs">
        <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-2 flex items-center justify-between border-b border-slate-200 pb-1.5">
          <span className="flex items-center gap-1.5 text-slate-800">
            <Sparkles className="w-3.5 h-3.5 text-amber-500" />
            Quick Add Key Evidence
          </span>
          <span className="text-[10px] text-slate-400 font-normal">One-Click Ingestion</span>
        </h3>
        <p className="text-[11px] text-slate-500 mb-2.5">
          Instant injection into active master queue with full judicial synopsis and relevance tags:
        </p>

        <div className="flex flex-col gap-1.5">
          {QUICK_EVIDENCE_PRESETS.map((preset, idx) => (
            <button
              key={idx}
              onClick={() => onQuickAdd(preset)}
              className="text-left bg-slate-100 hover:bg-blue-50 hover:border-blue-400 border border-slate-200 text-slate-800 p-2 rounded-lg text-xs font-medium transition-all group flex items-start gap-2"
            >
              <span className="text-blue-600 font-bold shrink-0 mt-0.5">+</span>
              <div className="min-w-0">
                <div className="font-semibold text-slate-900 group-hover:text-blue-700 text-xs">
                  {preset.title}
                </div>
                <div className="text-[10px] text-slate-500 truncate" title={preset.desc}>
                  {preset.desc}
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>
    </aside>
  );
};
