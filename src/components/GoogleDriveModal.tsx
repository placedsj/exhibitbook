import React, { useState, useEffect } from 'react';
import {
  X,
  UploadCloud,
  FolderOpen,
  Search,
  FileText,
  ExternalLink,
  CheckCircle2,
  AlertCircle,
  Plus,
  Loader2,
  HardDrive,
} from 'lucide-react';
import {
  uploadFileToDrive,
  listDriveFiles,
  openGooglePicker,
  DriveFileItem,
} from '../services/googleDriveService';
import { ExhibitItem, JurisdictionOption } from '../types/exhibit';
import { generateDirectPdfBlob } from '../utils/pdf-generator';

import { User } from 'firebase/auth';

interface GoogleDriveModalProps {
  isOpen: boolean;
  onClose: () => void;
  jurisdiction: JurisdictionOption;
  onAddExhibitFromDrive: (item: Partial<ExhibitItem>) => void;
  showToast: (msg: string) => void;
  user: User | null;
  onSignIn: () => void;
}

export const GoogleDriveModal: React.FC<GoogleDriveModalProps> = ({
  isOpen,
  onClose,
  jurisdiction,
  onAddExhibitFromDrive,
  showToast,
  user,
  onSignIn,
}) => {
  const [activeTab, setActiveTab] = useState<'upload' | 'browse' | 'picker'>('upload');
  
  // Upload State
  const [isUploading, setIsUploading] = useState<boolean>(false);
  const [uploadSuccessLink, setUploadSuccessLink] = useState<string | null>(null);
  const [uploadedFileName, setUploadedFileName] = useState<string>('');
  const [customFileName, setCustomFileName] = useState<string>(
    `${jurisdiction.code}_${jurisdiction.fileNumber}_Master_Exhibit_Book_${new Date().toISOString().slice(0, 10)}.pdf`
  );

  // Browse State
  const [driveFiles, setDriveFiles] = useState<DriveFileItem[]>([]);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [isLoadingFiles, setIsLoadingFiles] = useState<boolean>(false);
  const [browseError, setBrowseError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen && activeTab === 'browse') {
      fetchFiles();
    }
  }, [isOpen, activeTab]);

  const fetchFiles = async (query?: string) => {
    setIsLoadingFiles(true);
    setBrowseError(null);
    try {
      const files = await listDriveFiles(query);
      setDriveFiles(files);
    } catch (err: any) {
      console.error('Failed to fetch Drive files:', err);
      setBrowseError(err.message || 'Failed to list Google Drive files');
    } finally {
      setIsLoadingFiles(false);
    }
  };

  const handleUploadCurrentRecord = async () => {
    setIsUploading(true);
    setUploadSuccessLink(null);
    try {
      const sheets = Array.from(document.querySelectorAll<HTMLElement>('.court-sheet'));
      if (sheets.length === 0) {
        throw new Error('No court sheets found in active view to export.');
      }

      showToast('Rendering court record sheets to PDF for Drive upload...');
      
      const filename = customFileName.trim() || `${jurisdiction.code}_Court_Record.pdf`;
      const pdfBlob = await generateDirectPdfBlob(sheets);

      showToast('Uploading PDF directly to Google Drive...');
      const result = await uploadFileToDrive(
        pdfBlob,
        filename,
        `Official Court Record & Master Exhibit Book for ${jurisdiction.courtName} (File No: ${jurisdiction.fileNumber})`
      );

      setUploadedFileName(result.name);
      setUploadSuccessLink(result.webViewLink || `https://drive.google.com/file/d/${result.id}/view`);
      showToast(`Successfully saved "${result.name}" to Google Drive!`);
    } catch (err: any) {
      console.error('Drive upload error:', err);
      alert(`Upload failed: ${err.message}`);
    } finally {
      setIsUploading(false);
    }
  };

  const handleImportFile = (file: DriveFileItem) => {
    onAddExhibitFromDrive({
      title: file.name.replace(/\.[^/.]+$/, ''),
      file: file.name,
      date: new Date().toISOString().slice(0, 10),
      desc: `Imported from Google Drive (${file.name})`,
      rel: `Evidence document synchronized from Google Drive file record [ID: ${file.id}]`,
      category: file.mimeType.includes('pdf') ? 'Evidence' : 'Correspondence',
      pageCount: 1,
    });
    showToast(`Added "${file.name}" to Master Exhibit Queue`);
    onClose();
  };

  const handleLaunchPicker = async () => {
    try {
      showToast('Opening Google Drive Picker...');
      await openGooglePicker(
        (picked) => {
          onAddExhibitFromDrive({
            title: picked.name.replace(/\.[^/.]+$/, ''),
            file: picked.name,
            date: new Date().toISOString().slice(0, 10),
            desc: `Selected via Google Picker: ${picked.name}`,
            rel: `Primary judicial exhibit selected directly from user Google Drive [ID: ${picked.id}]`,
            category: 'Evidence',
            pageCount: 1,
          });
          showToast(`Selected "${picked.name}" via Google Picker`);
          onClose();
        },
        (err) => {
          console.warn('Picker error:', err);
          showToast('Google Picker was blocked by browser sandbox; switching to Drive browser.');
          setActiveTab('browse');
        }
      );
    } catch (err: any) {
      alert(`Could not launch Google Picker: ${err.message}`);
      setActiveTab('browse');
    }
  };

  if (!isOpen) return null;

  return (
    <div className="no-print fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs">
      <div className="bg-white rounded-xl shadow-2xl border border-slate-300 w-full max-w-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Modal Header */}
        <div className="bg-slate-900 text-white px-6 py-4 flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-blue-600/30 border border-blue-400/40 flex items-center justify-center text-blue-300">
              <HardDrive className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-100 flex items-center gap-2">
                Google Drive Integration
                <span className="text-[11px] font-medium bg-blue-950 text-blue-300 border border-blue-700/60 px-2 py-0.5 rounded">
                  Cloud Archive
                </span>
              </h2>
              <p className="text-xs text-slate-400">
                Save compiled exhibit books to Drive or import evidence files directly.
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

        {/* Tab Navigation */}
        <div className="flex border-b border-slate-200 bg-slate-50 px-6 pt-3 gap-2">
          <button
            onClick={() => setActiveTab('upload')}
            className={`flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-t-lg border-b-2 transition-colors ${
              activeTab === 'upload'
                ? 'border-blue-600 text-blue-700 bg-white'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            <UploadCloud className="w-4 h-4" />
            <span>Save Court PDF to Drive</span>
          </button>

          <button
            onClick={() => setActiveTab('browse')}
            className={`flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-t-lg border-b-2 transition-colors ${
              activeTab === 'browse'
                ? 'border-blue-600 text-blue-700 bg-white'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            <FolderOpen className="w-4 h-4" />
            <span>Browse &amp; Import from Drive</span>
          </button>

          <button
            onClick={() => {
              setActiveTab('picker');
              handleLaunchPicker();
            }}
            className={`flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-t-lg border-b-2 transition-colors ${
              activeTab === 'picker'
                ? 'border-blue-600 text-blue-700 bg-white'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            <Search className="w-4 h-4" />
            <span>Launch Google Picker</span>
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 overflow-y-auto flex-1 text-slate-800 text-sm">
          {!user && (
            <div className="mb-5 p-4 bg-blue-50 border border-blue-200 rounded-xl flex flex-col sm:flex-row items-center justify-between gap-4">
              <div>
                <h4 className="font-bold text-xs text-blue-900">Google Authentication Required</h4>
                <p className="text-xs text-blue-700 mt-0.5">
                  Sign in with your Google account to access your Drive files and save court records.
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

          {activeTab === 'upload' && (
            <div className="space-y-4">
              <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg">
                <h3 className="font-bold text-xs uppercase tracking-wider text-slate-700 mb-1">
                  Upload Compiled Record to Google Drive
                </h3>
                <p className="text-xs text-slate-500 mb-3">
                  Uploads an authentic, searchable PDF copy of your master exhibit binder directly into your personal Google Drive storage.
                </p>

                <div className="space-y-2">
                  <label className="block text-xs font-semibold text-slate-700">
                    File Name in Google Drive:
                  </label>
                  <input
                    type="text"
                    value={customFileName}
                    onChange={(e) => setCustomFileName(e.target.value)}
                    className="w-full text-xs font-mono p-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
                    placeholder="Enter file name..."
                  />
                </div>
              </div>

              {uploadSuccessLink ? (
                <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-lg flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                  <div className="flex-1">
                    <h4 className="font-bold text-xs text-emerald-800">
                      Successfully Uploaded to Google Drive
                    </h4>
                    <p className="text-xs text-emerald-700 mt-0.5">
                      File: <strong>{uploadedFileName}</strong>
                    </p>
                    <a
                      href={uploadSuccessLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-2 inline-flex items-center gap-1.5 text-xs font-bold text-blue-700 hover:underline"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      Open file in Google Drive
                    </a>
                  </div>
                </div>
              ) : null}

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-lg"
                >
                  Close
                </button>
                <button
                  type="button"
                  onClick={handleUploadCurrentRecord}
                  disabled={isUploading}
                  className="px-5 py-2 text-xs font-bold bg-blue-600 hover:bg-blue-500 text-white rounded-lg shadow-sm transition-all flex items-center gap-2 disabled:opacity-60"
                >
                  {isUploading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Compiling &amp; Uploading...</span>
                    </>
                  ) : (
                    <>
                      <UploadCloud className="w-4 h-4" />
                      <span>Upload to Google Drive</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          )}

          {activeTab === 'browse' && (
            <div className="space-y-4">
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') fetchFiles(searchQuery);
                    }}
                    placeholder="Search documents or PDFs in your Drive..."
                    className="w-full pl-9 pr-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  />
                </div>
                <button
                  onClick={() => fetchFiles(searchQuery)}
                  disabled={isLoadingFiles}
                  className="px-4 py-2 text-xs font-semibold bg-slate-800 text-white rounded-lg hover:bg-slate-700"
                >
                  Search
                </button>
              </div>

              {browseError && (
                <div className="p-3 bg-red-50 text-red-700 border border-red-200 rounded-lg text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{browseError}</span>
                </div>
              )}

              {isLoadingFiles ? (
                <div className="py-12 flex flex-col items-center justify-center text-slate-500 gap-2">
                  <Loader2 className="w-6 h-6 animate-spin text-blue-600" />
                  <p className="text-xs">Accessing Google Drive index...</p>
                </div>
              ) : driveFiles.length === 0 ? (
                <div className="py-12 text-center text-slate-500">
                  <FileText className="w-8 h-8 mx-auto text-slate-400 mb-2" />
                  <p className="text-xs font-medium">No files found matching your search.</p>
                  <p className="text-[11px] text-slate-400 mt-1">
                    Try searching for court documents, affidavits, or PDFs.
                  </p>
                </div>
              ) : (
                <div className="border border-slate-200 rounded-lg divide-y divide-slate-100 max-h-72 overflow-y-auto">
                  {driveFiles.map((file) => (
                    <div
                      key={file.id}
                      className="p-3 flex items-center justify-between gap-3 hover:bg-slate-50 transition-colors"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <FileText className="w-4 h-4 text-blue-600 shrink-0" />
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-slate-800 truncate">
                            {file.name}
                          </p>
                          <p className="text-[10px] text-slate-400 truncate">
                            {file.mimeType} • {file.modifiedTime ? new Date(file.modifiedTime).toLocaleDateString() : 'Recent'}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        {file.webViewLink && (
                          <a
                            href={file.webViewLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-1.5 text-slate-400 hover:text-slate-700"
                            title="Preview file"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                          </a>
                        )}
                        <button
                          onClick={() => handleImportFile(file)}
                          className="inline-flex items-center gap-1 text-[11px] font-bold bg-blue-50 text-blue-700 hover:bg-blue-100 border border-blue-200 px-2.5 py-1 rounded"
                        >
                          <Plus className="w-3 h-3" />
                          Import to Queue
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'picker' && (
            <div className="py-8 text-center space-y-3">
              <HardDrive className="w-10 h-10 mx-auto text-blue-600" />
              <h3 className="font-bold text-slate-800">Google Picker File Chooser</h3>
              <p className="text-xs text-slate-500 max-w-md mx-auto">
                Select documents or PDFs directly with Google&apos;s interactive file browser.
              </p>
              <button
                onClick={handleLaunchPicker}
                className="px-5 py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs rounded-lg shadow-sm"
              >
                Re-open Google Picker
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
