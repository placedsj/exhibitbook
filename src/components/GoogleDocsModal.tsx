import React, { useState } from 'react';
import {
  X,
  FileEdit,
  ExternalLink,
  CheckCircle2,
  Loader2,
  FileText,
  Scale,
} from 'lucide-react';
import { exportScheduleToGoogleDoc, CreateDocResult } from '../services/googleDocsService';
import { ExhibitItem, JurisdictionOption, JuratSettings } from '../types/exhibit';

import { User } from 'firebase/auth';

interface GoogleDocsModalProps {
  isOpen: boolean;
  onClose: () => void;
  jurisdiction: JurisdictionOption;
  settings: JuratSettings;
  exhibits: ExhibitItem[];
  showToast: (msg: string) => void;
  user: User | null;
  onSignIn: () => void;
}

export const GoogleDocsModal: React.FC<GoogleDocsModalProps> = ({
  isOpen,
  onClose,
  jurisdiction,
  settings,
  exhibits,
  showToast,
  user,
  onSignIn,
}) => {
  const [docTitle, setDocTitle] = useState<string>(
    `${jurisdiction.courtHeader} (${jurisdiction.fileNumber}) — Master Exhibit Schedule`
  );
  const [isExporting, setIsExporting] = useState<boolean>(false);
  const [createdDoc, setCreatedDoc] = useState<CreateDocResult | null>(null);

  const handleExport = async () => {
    setIsExporting(true);
    setCreatedDoc(null);
    try {
      showToast('Generating official Google Doc...');
      const result = await exportScheduleToGoogleDoc(
        jurisdiction,
        settings,
        exhibits,
        docTitle
      );
      setCreatedDoc(result);
      showToast('Google Doc created successfully!');
    } catch (err: any) {
      console.error('Failed to export to Google Docs:', err);
      alert(`Google Docs export failed: ${err.message}`);
    } finally {
      setIsExporting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="no-print fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs">
      <div className="bg-white rounded-xl shadow-2xl border border-slate-300 w-full max-w-xl overflow-hidden flex flex-col">
        {/* Modal Header */}
        <div className="bg-slate-900 text-white px-6 py-4 flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-blue-600/30 border border-blue-400/40 flex items-center justify-center text-blue-300">
              <FileEdit className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-100 flex items-center gap-2">
                Export to Google Docs
                <span className="text-[11px] font-medium bg-blue-950 text-blue-300 border border-blue-700/60 px-2 py-0.5 rounded">
                  Live Document
                </span>
              </h2>
              <p className="text-xs text-slate-400">
                Create an editable legal schedule and commissioned jurat record in Google Docs.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white p-1 rounded-md transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 space-y-4 text-sm text-slate-700">
          {!user && (
            <div className="p-4 bg-blue-50 border border-blue-200 rounded-xl flex flex-col sm:flex-row items-center justify-between gap-4">
              <div>
                <h4 className="font-bold text-xs text-blue-900">Google Authentication Required</h4>
                <p className="text-xs text-blue-700 mt-0.5">
                  Sign in with your Google account to create and export live documents to Google Docs.
                </p>
              </div>
              <button
                type="button"
                onClick={onSignIn}
                className="gsi-material-button shadow-sm shrink-0"
              >
                <div className="gsi-material-button-state"></div>
                <div className="gsi-material-button-content-wrapper">
                  <div className="gsi-material-button-icon">
                    <svg version="1.1" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" style={{ display: 'block' }}>
                      <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"></path>
                      <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"></path>
                      <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"></path>
                      <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"></path>
                      <path fill="none" d="M0 0h48v48H0z"></path>
                    </svg>
                  </div>
                  <span className="gsi-material-button-contents">Sign in with Google</span>
                </div>
              </button>
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Document Title:
            </label>
            <input
              type="text"
              value={docTitle}
              onChange={(e) => setDocTitle(e.target.value)}
              className="w-full text-xs font-medium p-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
            />
          </div>

          <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg space-y-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600 flex items-center gap-1.5">
              <Scale className="w-3.5 h-3.5 text-blue-600" />
              Document Contents Included
            </h3>
            <ul className="text-xs text-slate-600 space-y-1 pl-4 list-disc">
              <li>
                Official Court Heading: <strong>{jurisdiction.courtHeader}</strong> ({jurisdiction.fileNumber})
              </li>
              <li>
                Party Style of Cause: <strong>{settings.deponentName}</strong> (Appellant) v. <strong>EMMA ELIZABETH RYAN</strong> (Respondent)
              </li>
              <li>
                Full Master Schedule with <strong>{exhibits.length} Exhibit Tabs</strong> (Tabs A through {String.fromCharCode(64 + Math.min(26, exhibits.length))})
              </li>
              <li>Bates numbers, filing dates, source file names, and legal relevance statements</li>
              <li>Rule 39.01(5) Single Master Jurat certification signature block for Commissioner for Oaths</li>
            </ul>
          </div>

          {createdDoc && (
            <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-lg flex items-start gap-3">
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
              <div className="flex-1">
                <h4 className="font-bold text-xs text-emerald-800">
                  Google Doc Created Successfully!
                </h4>
                <p className="text-xs text-emerald-700 mt-0.5">
                  Your document is now ready for collaborative editing and review.
                </p>
                <a
                  href={createdDoc.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-2.5 inline-flex items-center gap-1.5 px-3 py-1.5 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs rounded-md shadow-xs transition-colors"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  Open in Google Docs
                </a>
              </div>
            </div>
          )}

          <div className="flex justify-end gap-3 pt-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-lg"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleExport}
              disabled={isExporting}
              className="px-5 py-2 text-xs font-bold bg-blue-600 hover:bg-blue-500 text-white rounded-lg shadow-sm transition-all flex items-center gap-2 disabled:opacity-60"
            >
              {isExporting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Creating Google Doc...</span>
                </>
              ) : (
                <>
                  <FileText className="w-4 h-4" />
                  <span>Create Google Doc</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
