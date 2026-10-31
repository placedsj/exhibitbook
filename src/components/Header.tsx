import React from 'react';
import {
  Printer,
  Download,
  FileSpreadsheet,
  Settings,
  PlusCircle,
  FileText,
  Table,
  BookOpen,
  Scale,
  ShieldCheck,
  RotateCcw,
} from 'lucide-react';
import { JurisdictionCode, JurisdictionOption, JuratSettings } from '../types/exhibit';
import { JURISDICTIONS } from '../utils/exhibit-logic';

interface HeaderProps {
  currentJurisdiction: JurisdictionCode;
  onJurisdictionChange: (code: JurisdictionCode) => void;
  onPrint: () => void;
  onDownloadPdf: () => void;
  onExportHtml: () => void;
  isGeneratingPdf: boolean;
  onOpenBatchPrint: () => void;
  batchSelectedCount: number;
  onExportMarkdown: () => void;
  onExportCsv: () => void;
  onOpenSettings: () => void;
  onAddNew: () => void;
  activeView: 'binder' | 'table';
  onViewChange: (view: 'binder' | 'table') => void;
  onResetDefaults: () => void;
  exhibitCount: number;
}

export const Header: React.FC<HeaderProps> = ({
  currentJurisdiction,
  onJurisdictionChange,
  onPrint,
  onDownloadPdf,
  onExportHtml,
  isGeneratingPdf,
  onOpenBatchPrint,
  batchSelectedCount,
  onExportMarkdown,
  onExportCsv,
  onOpenSettings,
  onAddNew,
  activeView,
  onViewChange,
  onResetDefaults,
  exhibitCount,
}) => {
  const currentConfig: JurisdictionOption = JURISDICTIONS[currentJurisdiction];

  return (
    <header className="no-print bg-slate-900 text-white border-b-2 border-slate-950 sticky top-0 z-50 shadow-md">
      {/* Top Banner */}
      <div className="max-w-7xl mx-auto px-4 py-2.5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-blue-600 flex items-center justify-center text-white shadow-sm ring-1 ring-blue-400/40">
            <Scale className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-bold text-base tracking-tight text-slate-100">
                Schulz Master Exhibit Compiler &amp; Binder
              </h1>
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold bg-emerald-950 text-emerald-300 border border-emerald-700/60 px-2 py-0.5 rounded">
                <ShieldCheck className="w-3 h-3 text-emerald-400" />
                Rule 39.01(5) Compliant
              </span>
            </div>
            <p className="text-xs text-slate-400 flex items-center gap-2 mt-0.5">
              <span>NBCA File: <strong className="text-slate-200">110-26-CA</strong></span>
              <span className="text-slate-600">•</span>
              <span>King&apos;s Bench File: <strong className="text-slate-200">FDSJ-739-2024</strong></span>
              <span className="text-slate-600">•</span>
              <span className="text-blue-300 font-medium">Bates Prefix: {currentConfig.prefix}</span>
            </p>
          </div>
        </div>

        {/* Center / Right Controls */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Jurisdiction Selector */}
          <div className="flex items-center gap-1.5 bg-slate-800/90 border border-slate-700 rounded-lg p-1">
            <label htmlFor="jurisdiction-select" className="sr-only">
              Select Jurisdiction
            </label>
            <select
              id="jurisdiction-select"
              value={currentJurisdiction}
              onChange={(e) => onJurisdictionChange(e.target.value as JurisdictionCode)}
              className="bg-slate-800 text-slate-100 text-xs font-semibold px-2.5 py-1.5 rounded focus:outline-none focus:ring-1 focus:ring-blue-500 cursor-pointer"
            >
              {Object.values(JURISDICTIONS).map((j) => (
                <option key={j.code} value={j.code}>
                  {j.label}
                </option>
              ))}
            </select>
          </div>

          {/* View Toggle */}
          <div className="flex items-center bg-slate-800 border border-slate-700 rounded-lg p-0.5 text-xs font-medium">
            <button
              onClick={() => onViewChange('binder')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md transition-colors ${
                activeView === 'binder'
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
              title="Court Sheet Binder Preview"
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>Binder Preview</span>
            </button>
            <button
              onClick={() => onViewChange('table')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md transition-colors ${
                activeView === 'table'
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
              title="Schedule Table Grid"
            >
              <Table className="w-3.5 h-3.5" />
              <span>Index Table ({exhibitCount})</span>
            </button>
          </div>

          {/* Action Buttons */}
          <button
            onClick={onDownloadPdf}
            disabled={isGeneratingPdf}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-700 hover:bg-emerald-600 text-white shadow-sm transition-all focus:ring-2 focus:ring-emerald-400 focus:outline-none disabled:opacity-60"
            title="Download true PDF file directly to your computer"
          >
            {isGeneratingPdf ? (
              <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              <Download className="w-3.5 h-3.5" />
            )}
            <span>{isGeneratingPdf ? 'Generating PDF...' : 'Download .PDF'}</span>
          </button>

          <button
            onClick={onPrint}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-blue-600 hover:bg-blue-500 text-white shadow-sm transition-all focus:ring-2 focus:ring-blue-400 focus:outline-none"
            title="Open Browser Print Dialog (Ctrl+P / Save as PDF)"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Browser Print</span>
          </button>

          <button
            onClick={onOpenBatchPrint}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 text-white shadow-sm transition-all focus:ring-2 focus:ring-indigo-400 focus:outline-none"
            title="Batch Print or Download Specific Selected Exhibits"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Batch Utility ({batchSelectedCount})</span>
          </button>

          <button
            onClick={onExportHtml}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-all focus:outline-none"
            title="Export Standalone Printable HTML Bundle"
          >
            <FileText className="w-3.5 h-3.5 text-cyan-400" />
            <span>Printable HTML</span>
          </button>

          <button
            onClick={onExportMarkdown}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-red-800 hover:bg-red-700 text-white shadow-sm transition-all focus:ring-2 focus:ring-red-400 focus:outline-none"
            title="Export Markdown Schedule of Exhibits"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export Markdown</span>
          </button>

          <button
            onClick={onExportCsv}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-all focus:outline-none"
            title="Export CSV for Court Registrar / Counsel"
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-400" />
            <span>CSV Index</span>
          </button>

          <button
            onClick={onOpenSettings}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition-all focus:outline-none"
            title="Jurat & Deponent Settings"
          >
            <Settings className="w-3.5 h-3.5" />
            <span>Jurat Setup</span>
          </button>

          <button
            onClick={onAddNew}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-700 hover:bg-emerald-600 text-white shadow-sm transition-all focus:outline-none"
            title="Add New Exhibit Tab"
          >
            <PlusCircle className="w-3.5 h-3.5" />
            <span>Add Exhibit</span>
          </button>
        </div>
      </div>
    </header>
  );
};
