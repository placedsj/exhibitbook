import React, { useState } from 'react';
import {
  X,
  Mail,
  Send,
  AlertTriangle,
  FileCheck,
  CheckCircle2,
  Loader2,
  ShieldAlert,
} from 'lucide-react';
import { sendCourtServiceEmail } from '../services/gmailService';
import { ExhibitItem, JurisdictionOption, JuratSettings } from '../types/exhibit';
import { generateDirectPdfBlob } from '../utils/pdf-generator';

import { User } from 'firebase/auth';

interface GmailServiceModalProps {
  isOpen: boolean;
  onClose: () => void;
  jurisdiction: JurisdictionOption;
  settings: JuratSettings;
  exhibits: ExhibitItem[];
  showToast: (msg: string) => void;
  user: User | null;
  onSignIn: () => void;
}

export const GmailServiceModal: React.FC<GmailServiceModalProps> = ({
  isOpen,
  onClose,
  jurisdiction,
  settings,
  exhibits,
  showToast,
  user,
  onSignIn,
}) => {
  const [recipient, setRecipient] = useState<string>('placed.sj@gmail.com');
  const [cc, setCc] = useState<string>('');
  const [subject, setSubject] = useState<string>(
    `SERVICE: ${jurisdiction.code} File ${jurisdiction.fileNumber} — Schulz v. Ryan — Master Exhibit Book & Notice of Motion`
  );
  const [bodyText, setBodyText] = useState<string>(
`TAKE NOTICE that the Appellant / Moving Party, ${settings.deponentName}, hereby serves upon you the enclosed Master Exhibit Book and Court Record in respect of ${jurisdiction.courtHeader} Appeal File No. ${jurisdiction.fileNumber} (King's Bench Trial File No. ${settings.courtFileNo}).

This formal electronic service is made in strict accordance with Rule 18 of the New Brunswick Rules of Court.

The enclosed compilation contains ${exhibits.length} sequentially lettered exhibits (Tabs A through ${String.fromCharCode(64 + Math.min(26, exhibits.length))}) verified under a single commissioned jurat pursuant to Rule 39.01(5).

Dated: ${settings.swearingDay} ${settings.swearingMonth} ${settings.swearingYear}
Party Serving: ${settings.deponentName}
Contact / Service Address: ${settings.deponentAddress}
Electronic Service Email: placed.sj@gmail.com`
  );

  const [attachPdf, setAttachPdf] = useState<boolean>(true);
  const [isSending, setIsSending] = useState<boolean>(false);
  const [showConfirmDialog, setShowConfirmDialog] = useState<boolean>(false);
  const [sentMessageId, setSentMessageId] = useState<string | null>(null);

  const handleOpenConfirm = () => {
    if (!recipient.trim() || !recipient.includes('@')) {
      alert('Please specify a valid recipient email address.');
      return;
    }
    setShowConfirmDialog(true);
  };

  const handleExecuteSend = async () => {
    setShowConfirmDialog(false);
    setIsSending(true);
    setSentMessageId(null);

    try {
      let attachmentBlob: Blob | undefined = undefined;
      let attachmentFileName: string | undefined = undefined;

      if (attachPdf) {
        showToast('Compiling court sheets into PDF attachment...');
        const sheets = Array.from(document.querySelectorAll<HTMLElement>('.court-sheet'));
        if (sheets.length > 0) {
          attachmentFileName = `${jurisdiction.code}_${jurisdiction.fileNumber}_Court_Record.pdf`;
          attachmentBlob = await generateDirectPdfBlob(sheets);
        }
      }

      showToast('Dispatching court service email via Gmail API...');
      const result = await sendCourtServiceEmail({
        to: recipient,
        cc: cc.trim() || undefined,
        subject,
        bodyText,
        attachmentBlob,
        attachmentFileName,
      });

      setSentMessageId(result.id);
      showToast(`Court document served via Gmail! Message ID: ${result.id.slice(0, 10)}...`);
    } catch (err: any) {
      console.error('Failed to send email:', err);
      alert(`Service dispatch failed: ${err.message}`);
    } finally {
      setIsSending(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="no-print fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs">
      <div className="bg-white rounded-xl shadow-2xl border border-slate-300 w-full max-w-2xl overflow-hidden flex flex-col max-h-[92vh]">
        {/* Modal Header */}
        <div className="bg-slate-900 text-white px-6 py-4 flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-blue-600/30 border border-blue-400/40 flex items-center justify-center text-blue-300">
              <Mail className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-100 flex items-center gap-2">
                Electronic Court Service via Gmail
                <span className="text-[11px] font-medium bg-emerald-950 text-emerald-300 border border-emerald-700/60 px-2 py-0.5 rounded">
                  Rule 18 Compliant
                </span>
              </h2>
              <p className="text-xs text-slate-400">
                Formal service of Court of Appeal record &amp; exhibits to counsel or registry.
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
        <div className="p-6 overflow-y-auto space-y-4 text-sm text-slate-700 flex-1">
          {sentMessageId ? (
            <div className="p-5 bg-emerald-50 border border-emerald-200 rounded-xl space-y-3">
              <div className="flex items-center gap-3 text-emerald-800 font-bold text-base">
                <CheckCircle2 className="w-6 h-6 text-emerald-600" />
                <span>Service Email Dispatched Successfully!</span>
              </div>
              <p className="text-xs text-emerald-700">
                Your email has been transmitted through Gmail to <strong>{recipient}</strong>.
                {attachPdf && ' The compiled master exhibit PDF was attached.'}
              </p>
              <div className="p-2.5 bg-emerald-100/60 border border-emerald-200 rounded text-xs font-mono text-emerald-900">
                Gmail Message ID: {sentMessageId}
              </div>
              <div className="flex justify-end pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 text-xs font-bold bg-emerald-700 hover:bg-emerald-600 text-white rounded-lg"
                >
                  Close
                </button>
              </div>
            </div>
          ) : (
            <>
              {!user && (
                <div className="p-4 bg-amber-50 border border-amber-200 rounded-xl flex flex-col sm:flex-row items-center justify-between gap-4">
                  <div>
                    <h4 className="font-bold text-xs text-amber-900">Google Authentication Required</h4>
                    <p className="text-xs text-amber-700 mt-0.5">
                      Sign in with your Google account to authorize sending formal service emails via Gmail.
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

              {/* Recipient */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Recipient Email (Counsel or Court Registry):
                </label>
                <input
                  type="email"
                  value={recipient}
                  onChange={(e) => setRecipient(e.target.value)}
                  className="w-full text-xs font-medium p-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  placeholder="e.g. opposingcounsel@lawfirm.nb.ca or registrar@courtnb.ca"
                />
              </div>

              {/* CC */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Cc (Optional):
                </label>
                <input
                  type="text"
                  value={cc}
                  onChange={(e) => setCc(e.target.value)}
                  className="w-full text-xs font-medium p-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  placeholder="e.g. co-counsel@example.com"
                />
              </div>

              {/* Subject */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Email Subject:
                </label>
                <input
                  type="text"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="w-full text-xs font-medium p-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
                />
              </div>

              {/* Body */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Formal Legal Service Notice Body:
                </label>
                <textarea
                  rows={6}
                  value={bodyText}
                  onChange={(e) => setBodyText(e.target.value)}
                  className="w-full text-xs font-mono p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none leading-relaxed"
                />
              </div>

              {/* Attachment Checkbox */}
              <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <FileCheck className="w-4 h-4 text-blue-600" />
                  <span className="text-xs font-semibold text-slate-700">
                    Attach Compiled Master Exhibit Book PDF ({exhibits.length} exhibits)
                  </span>
                </div>
                <input
                  type="checkbox"
                  checked={attachPdf}
                  onChange={(e) => setAttachPdf(e.target.checked)}
                  className="w-4 h-4 text-blue-600 rounded border-slate-300 focus:ring-blue-500 cursor-pointer"
                />
              </div>

              {/* Footer Buttons */}
              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleOpenConfirm}
                  disabled={isSending}
                  className="px-5 py-2 text-xs font-bold bg-blue-600 hover:bg-blue-500 text-white rounded-lg shadow-sm transition-all flex items-center gap-2 disabled:opacity-60"
                >
                  <Send className="w-4 h-4" />
                  <span>Review &amp; Transmit Service</span>
                </button>
              </div>
            </>
          )}
        </div>

        {/* MANDATORY USER CONFIRMATION DIALOG (Workspace Integration Skill requirement) */}
        {showConfirmDialog && (
          <div className="absolute inset-0 z-60 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-6">
            <div className="bg-white rounded-xl shadow-2xl border border-red-300 max-w-md w-full p-6 text-slate-800 space-y-4">
              <div className="flex items-center gap-3 text-red-600">
                <div className="w-10 h-10 rounded-full bg-red-100 flex items-center justify-center shrink-0">
                  <ShieldAlert className="w-6 h-6 text-red-600" />
                </div>
                <div>
                  <h3 className="font-bold text-sm text-slate-900">
                    Confirm Electronic Service Dispatch
                  </h3>
                  <p className="text-xs text-red-600 font-medium">
                    This action will send a formal email from your Gmail account.
                  </p>
                </div>
              </div>

              <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg text-xs space-y-1.5">
                <p>
                  <strong>Recipient:</strong> {recipient}
                </p>
                <p>
                  <strong>Subject:</strong> {subject}
                </p>
                <p>
                  <strong>Attachment:</strong>{' '}
                  {attachPdf
                    ? `Official Court Record PDF (${exhibits.length} exhibits)`
                    : 'None (Plain text service statement)'}
                </p>
              </div>

              <p className="text-xs text-slate-600">
                Are you sure you want to transmit this formal electronic court service notice?
                This action cannot be undone.
              </p>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowConfirmDialog(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleExecuteSend}
                  className="px-5 py-2 text-xs font-bold bg-red-600 hover:bg-red-700 text-white rounded-lg shadow-sm flex items-center gap-1.5"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Yes, Transmit via Gmail</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
