import React from 'react';
import {
  Search,
  Copy,
  Check,
  Edit2,
  Trash2,
  ArrowUp,
  ArrowDown,
  Eye,
  FileSpreadsheet,
  Download,
  ShieldCheck,
  BookOpen,
} from 'lucide-react';
import { ExhibitItem, JurisdictionOption } from '../types/exhibit';
import { getBatesNumber, getTabLetter, generateBatesCitation } from '../utils/exhibit-logic';

interface ScheduleTableViewProps {
  exhibits: ExhibitItem[];
  jurisdiction: JurisdictionOption;
  batesPrefixOverride?: string;
  onEditExhibit: (exhibit: ExhibitItem) => void;
  onDeleteExhibit: (id: string) => void;
  onMoveUp: (index: number) => void;
  onMoveDown: (index: number) => void;
  onViewInSheet: (index: number) => void;
  onExportCsv: () => void;
  onExportMarkdown: () => void;
}

export const ScheduleTableView: React.FC<ScheduleTableViewProps> = ({
  exhibits,
  jurisdiction,
  batesPrefixOverride,
  onEditExhibit,
  onDeleteExhibit,
  onMoveUp,
  onMoveDown,
  onViewInSheet,
  onExportCsv,
  onExportMarkdown,
}) => {
  const [filterText, setFilterText] = React.useState('');
  const [copiedId, setCopiedId] = React.useState<string | null>(null);

  const prefix = batesPrefixOverride || jurisdiction.prefix;

  const filtered = exhibits.filter((item, idx) => {
    const tab = getTabLetter(idx).toLowerCase();
    const q = filterText.toLowerCase().trim();
    if (!q) return true;
    return (
      item.title.toLowerCase().includes(q) ||
      item.desc.toLowerCase().includes(q) ||
      item.file.toLowerCase().includes(q) ||
      item.rel.toLowerCase().includes(q) ||
      tab.includes(q)
    );
  });

  const handleCopyCitation = (ex: ExhibitItem, idx: number) => {
    const tab = getTabLetter(idx);
    const bates = getBatesNumber(prefix, idx);
    const citation = generateBatesCitation(tab, bates, ex.title);
    navigator.clipboard.writeText(citation);
    setCopiedId(ex.id);
    setTimeout(() => setCopiedId(null), 1800);
  };

  const totalAttachmentsPages = exhibits.reduce((acc, curr) => acc + (curr.pageCount || 1), 0);

  return (
    <div className="bg-white border border-slate-300 rounded-xl shadow-xs overflow-hidden flex flex-col">
      {/* Top Banner & Stats */}
      <div className="bg-slate-900 text-white p-4 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-bold flex items-center gap-2">
            <FileSpreadsheet className="w-5 h-5 text-blue-400" />
            Master Schedule of Evidence &amp; Exhibit Index
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Full tabular view for legal scrutiny, registrar filings, and factum cross-referencing
          </p>
        </div>

        {/* Action pills */}
        <div className="flex items-center gap-2">
          <button
            onClick={onExportCsv}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-100 border border-slate-700 transition-colors"
          >
            <Download className="w-3.5 h-3.5 text-emerald-400" />
            Download CSV Index
          </button>
          <button
            onClick={onExportMarkdown}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-red-800 hover:bg-red-700 text-white transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            Export Markdown
          </button>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-4 bg-slate-50 border-b border-slate-200 text-xs">
        <div className="bg-white p-2.5 rounded-lg border border-slate-200">
          <div className="text-slate-500 text-[10px] uppercase font-bold tracking-wider">
            Total Exhibits
          </div>
          <div className="text-lg font-bold text-slate-900">{exhibits.length} Tabs</div>
        </div>
        <div className="bg-white p-2.5 rounded-lg border border-slate-200">
          <div className="text-slate-500 text-[10px] uppercase font-bold tracking-wider">
            Bates Sequence
          </div>
          <div className="text-xs font-mono font-bold text-blue-700 truncate mt-1">
            {getBatesNumber(prefix, 0)} - {getBatesNumber(prefix, Math.max(0, exhibits.length - 1))}
          </div>
        </div>
        <div className="bg-white p-2.5 rounded-lg border border-slate-200">
          <div className="text-slate-500 text-[10px] uppercase font-bold tracking-wider">
            Total Est. Pages
          </div>
          <div className="text-lg font-bold text-slate-900">
            {2 + totalAttachmentsPages} Pages
          </div>
        </div>
        <div className="bg-white p-2.5 rounded-lg border border-slate-200">
          <div className="text-slate-500 text-[10px] uppercase font-bold tracking-wider">
            Jurat Protocol
          </div>
          <div className="text-xs font-bold text-emerald-700 truncate mt-1 flex items-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5" />
            Rule 39.01(5) Single
          </div>
        </div>
      </div>

      {/* Filter bar */}
      <div className="p-3 bg-white border-b border-slate-200 flex items-center justify-between">
        <div className="relative w-full max-w-sm">
          <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-slate-400" />
          <input
            type="text"
            value={filterText}
            onChange={(e) => setFilterText(e.target.value)}
            placeholder="Search schedule table..."
            className="w-full pl-8 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-300 rounded-lg text-slate-800 placeholder-slate-400 focus:bg-white focus:outline-none focus:ring-1 focus:ring-blue-500"
          />
        </div>
        <span className="text-xs text-slate-500">
          Showing {filtered.length} of {exhibits.length} records
        </span>
      </div>

      {/* Table Content */}
      <div className="overflow-x-auto max-h-[600px]">
        <table className="min-w-full w-full text-left text-xs border-collapse">
          <thead className="bg-slate-100 text-slate-700 font-bold border-b border-slate-300 sticky top-0 z-10">
            <tr>
              <th className="py-2.5 px-3 w-16 text-center">Tab</th>
              <th className="py-2.5 px-3 w-36">Bates Tag</th>
              <th className="py-2.5 px-3 min-w-[220px]">Document Title &amp; File</th>
              <th className="py-2.5 px-3 w-28">Date</th>
              <th className="py-2.5 px-3 min-w-[240px]">Legal Relevance</th>
              <th className="py-2.5 px-3 w-28">Category</th>
              <th className="py-2.5 px-3 w-40 text-center">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {filtered.map((ex) => {
              const actualIdx = exhibits.findIndex((item) => item.id === ex.id);
              const tab = getTabLetter(actualIdx);
              const bates = getBatesNumber(prefix, actualIdx);

              return (
                <tr key={ex.id} className="hover:bg-slate-50 transition-colors">
                  <td className="py-3 px-3 text-center font-bold text-slate-900 bg-slate-50/50">
                    Tab {tab}
                  </td>
                  <td className="py-3 px-3 font-mono font-bold text-slate-800 text-[11px]">
                    <span className="bg-slate-100 px-1.5 py-0.5 rounded border border-slate-300">
                      {bates}
                    </span>
                  </td>
                  <td className="py-3 px-3">
                    <div className="font-bold text-slate-900">{ex.title}</div>
                    <div className="text-[11px] text-slate-500 font-mono mt-0.5">{ex.file}</div>
                    <div className="text-[11px] text-slate-600 mt-1 line-clamp-1 italic">
                      {ex.desc}
                    </div>
                  </td>
                  <td className="py-3 px-3 font-medium text-slate-700 whitespace-nowrap">
                    {ex.date}
                  </td>
                  <td className="py-3 px-3 text-blue-900 font-medium leading-relaxed">
                    {ex.rel}
                  </td>
                  <td className="py-3 px-3">
                    {ex.category && (
                      <span className="inline-block px-2 py-0.5 rounded text-[10px] font-semibold bg-slate-100 text-slate-700 border border-slate-200">
                        {ex.category}
                      </span>
                    )}
                  </td>
                  <td className="py-3 px-3 text-center">
                    <div className="flex items-center justify-center gap-1">
                      <button
                        onClick={() => handleCopyCitation(ex, actualIdx)}
                        className="p-1.5 rounded hover:bg-slate-200 text-slate-600"
                        title="Copy Legal Citation"
                        aria-label={`Copy citation for Tab ${tab}`}
                      >
                        {copiedId === ex.id ? (
                          <Check className="w-3.5 h-3.5 text-emerald-600" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                      </button>
                      <button
                        onClick={() => onViewInSheet(actualIdx)}
                        className="p-1.5 rounded hover:bg-blue-100 text-blue-700"
                        title="View Court Sheet"
                        aria-label={`View Tab ${tab} Court Sheet`}
                      >
                        <Eye className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => onEditExhibit(ex)}
                        className="p-1.5 rounded hover:bg-slate-200 text-slate-700"
                        title="Edit Exhibit"
                        aria-label={`Edit Tab ${tab}`}
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => onDeleteExhibit(ex.id)}
                        className="p-1.5 rounded hover:bg-red-100 text-red-600"
                        title="Delete Exhibit"
                        aria-label={`Delete Tab ${tab}`}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};
