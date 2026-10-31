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
  HardDrive,
  FileEdit,
  Mail,
  Search,
  LogOut,
  UserCheck,
} from 'lucide-react';
import { User } from 'firebase/auth';
import { JurisdictionCode, JurisdictionOption } from '../types/exhibit';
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
  // Google Workspace props
  user: User | null;
  isSigningIn: boolean;
  onSignIn: () => void;
  onSignOut: () => void;
  onOpenDriveModal: () => void;
  onOpenDocsModal: () => void;
  onOpenGmailModal: () => void;
  onLaunchPicker: () => void;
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
  exhibitCount,
  user,
  isSigningIn,
  onSignIn,
  onSignOut,
  onOpenDriveModal,
  onOpenDocsModal,
  onOpenGmailModal,
  onLaunchPicker,
}) => {
  const currentConfig: JurisdictionOption = JURISDICTIONS[currentJurisdiction];

  return (
    <header className="no-print bg-slate-900 text-white border-b-2 border-slate-950 sticky top-0 z-50 shadow-md">
      {/* Top Brand & Workspace Identity Row */}
      <div className="max-w-7xl mx-auto px-4 py-2 border-b border-slate-800 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-blue-600 flex items-center justify-center text-white shadow-sm ring-1 ring-blue-400/40">
            <Scale className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-bold text-sm sm:text-base tracking-tight text-slate-100">
                Schulz Master Exhibit Compiler &amp; Binder
              </h1>
              <span className="inline-flex items-center gap-1 text-[10px] font-semibold bg-emerald-950 text-emerald-300 border border-emerald-700/60 px-1.5 py-0.5 rounded">
                <ShieldCheck className="w-3 h-3 text-emerald-400" />
                Rule 39.01(5)
              </span>
            </div>
            <p className="text-[11px] text-slate-400 flex flex-wrap items-center gap-2">
              <span>NBCA: <strong className="text-slate-200">110-26-CA</strong></span>
              <span className="text-slate-600">•</span>
              <span>King&apos;s Bench: <strong className="text-slate-200">FDSJ-739-2024</strong></span>
              <span className="text-slate-600">•</span>
              <span className="text-blue-300 font-medium">Bates: {currentConfig.prefix}</span>
            </p>
          </div>
        </div>

        {/* Google Workspace Authentication & Status */}
        <div className="flex items-center gap-2.5">
          {user ? (
            <div className="flex items-center gap-2 bg-slate-800/90 border border-slate-700 rounded-lg px-2.5 py-1 text-xs">
              {user.photoURL ? (
                <img
                  src={user.photoURL}
                  alt={user.displayName || 'User'}
                  className="w-5 h-5 rounded-full ring-1 ring-emerald-400"
                />
              ) : (
                <UserCheck className="w-4 h-4 text-emerald-400" />
              )}
              <div className="flex flex-col text-left">
                <span className="font-semibold text-slate-200 text-[11px] leading-tight truncate max-w-[150px]">
                  {user.email || user.displayName || 'Authenticated'}
                </span>
                <span className="text-[9px] text-emerald-400 leading-tight">
                  Google Workspace Connected
                </span>
              </div>
              <button
                onClick={onSignOut}
                className="ml-1 text-slate-400 hover:text-red-400 p-1 rounded transition-colors"
                title="Sign out of Google"
              >
                <LogOut className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            /* Official Google Sign-In button per guidelines */
            <button
              onClick={onSignIn}
              disabled={isSigningIn}
              className="gsi-material-button disabled:opacity-60 shadow-sm"
              title="Sign in with your Google account to enable Drive, Docs, and Gmail"
            >
              <div className="gsi-material-button-state"></div>
              <div className="gsi-material-button-content-wrapper">
                <div className="gsi-material-button-icon">
                  <svg
                    version="1.1"
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 48 48"
                    style={{ display: 'block' }}
                  >
                    <path
                      fill="#EA4335"
                      d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
                    ></path>
                    <path
                      fill="#4285F4"
                      d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
                    ></path>
                    <path
                      fill="#FBBC05"
                      d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
                    ></path>
                    <path
                      fill="#34A853"
                      d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
                    ></path>
                    <path fill="none" d="M0 0h48v48H0z"></path>
                  </svg>
                </div>
                <span className="gsi-material-button-contents">
                  {isSigningIn ? 'Connecting...' : 'Sign in with Google'}
                </span>
              </div>
            </button>
          )}
        </div>
      </div>

      {/* Main Controls & Actions Row */}
      <div className="max-w-7xl mx-auto px-4 py-2 flex flex-wrap items-center justify-between gap-3">
        {/* Left Side: Jurisdiction & View Switcher */}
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
              className="bg-slate-800 text-slate-100 text-xs font-semibold px-2 py-1 rounded focus:outline-none focus:ring-1 focus:ring-blue-500 cursor-pointer"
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
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md transition-colors ${
                activeView === 'binder'
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
              title="Court Sheet Binder Preview"
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>Binder</span>
            </button>
            <button
              onClick={() => onViewChange('table')}
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md transition-colors ${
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
        </div>

        {/* Center/Right: Google Workspace Integration Buttons + Standard Exports */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Google Drive Actions */}
          <div className="flex items-center bg-slate-800/80 border border-slate-700/80 rounded-lg p-0.5">
            <button
              onClick={onOpenDriveModal}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold text-blue-300 hover:bg-slate-700 transition-colors"
              title="Save compiled record directly to Google Drive"
            >
              <HardDrive className="w-3.5 h-3.5 text-blue-400" />
              <span>Google Drive</span>
            </button>
            <button
              onClick={onLaunchPicker}
              className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-xs font-semibold text-slate-300 hover:bg-slate-700 transition-colors"
              title="Pick files from Drive using Google Picker"
            >
              <Search className="w-3 h-3 text-cyan-400" />
              <span>Picker</span>
            </button>
          </div>

          {/* Google Docs Export */}
          <button
            onClick={onOpenDocsModal}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-blue-200 border border-slate-700 transition-all focus:outline-none"
            title="Export Exhibit Schedule to a formatted Google Doc"
          >
            <FileEdit className="w-3.5 h-3.5 text-blue-400" />
            <span>Docs Export</span>
          </button>

          {/* Gmail Electronic Service */}
          <button
            onClick={onOpenGmailModal}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-amber-200 border border-slate-700 transition-all focus:outline-none"
            title="Formal Electronic Court Service via Gmail (Rule 18)"
          >
            <Mail className="w-3.5 h-3.5 text-amber-400" />
            <span>Serve via Gmail</span>
          </button>

          {/* Direct PDF Download */}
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
            <span>{isGeneratingPdf ? 'Generating...' : 'Download .PDF'}</span>
          </button>

          {/* Browser Print */}
          <button
            onClick={onPrint}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-blue-600 hover:bg-blue-500 text-white shadow-sm transition-all focus:ring-2 focus:ring-blue-400 focus:outline-none"
            title="Open Browser Print Dialog (Ctrl+P / Save as PDF)"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Print</span>
          </button>

          {/* Batch Print Utility */}
          <button
            onClick={onOpenBatchPrint}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 text-white shadow-sm transition-all focus:ring-2 focus:ring-indigo-400 focus:outline-none"
            title="Batch Print or Download Specific Selected Exhibits"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Batch ({batchSelectedCount})</span>
          </button>

          {/* Printable HTML */}
          <button
            onClick={onExportHtml}
            className="inline-flex items-center gap-1.5 px-2 py-1.5 rounded-lg text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition-all focus:outline-none"
            title="Export Standalone Printable HTML Bundle"
          >
            <FileText className="w-3.5 h-3.5 text-cyan-400" />
            <span className="hidden sm:inline">HTML</span>
          </button>

          {/* Markdown / CSV / Jurat Setup */}
          <button
            onClick={onExportMarkdown}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-red-900/80 hover:bg-red-800 text-white shadow-sm transition-all focus:outline-none"
            title="Export Markdown Schedule of Exhibits"
          >
            <span>MD</span>
          </button>

          <button
            onClick={onExportCsv}
            className="inline-flex items-center gap-1.5 px-2 py-1.5 rounded-lg text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition-all focus:outline-none"
            title="Export CSV for Court Registrar / Counsel"
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-400" />
            <span>CSV</span>
          </button>

          <button
            onClick={onOpenSettings}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition-all focus:outline-none"
            title="Jurat & Deponent Settings"
          >
            <Settings className="w-3.5 h-3.5" />
            <span>Jurat</span>
          </button>

          <button
            onClick={onAddNew}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-700 hover:bg-emerald-600 text-white shadow-sm transition-all focus:outline-none"
            title="Add New Exhibit Tab"
          >
            <PlusCircle className="w-3.5 h-3.5" />
            <span>Add Tab</span>
          </button>
        </div>
      </div>
    </header>
  );
};
