import React, { useState, useEffect } from 'react';
import { User } from 'firebase/auth';
import { Header } from './components/Header';
import { ExhibitQueue } from './components/ExhibitQueue';
import { CourtPreviewPane } from './components/CourtPreviewPane';
import { ExhibitEditorModal } from './components/ExhibitEditorModal';
import { JuratSettingsModal } from './components/JuratSettingsModal';
import { ScheduleTableView } from './components/ScheduleTableView';
import { BatchPrintModal } from './components/BatchPrintModal';
import { GoogleDriveModal } from './components/GoogleDriveModal';
import { GoogleDocsModal } from './components/GoogleDocsModal';
import { GmailServiceModal } from './components/GmailServiceModal';
import { NoticeBanner } from './components/NoticeBanner';
import { DocumentIngestionWorkstation } from './components/DocumentIngestionWorkstation';
import { ExhibitItem, JurisdictionCode, JuratSettings, ExhibitSetMode } from './types/exhibit';
import {
  INITIAL_EXHIBITS,
  INITIAL_JURAT_SETTINGS,
  QUICK_EVIDENCE_PRESETS,
  FRESH_50_EXHIBITS,
  GNB_1000_EXHIBITS,
} from './data/default-exhibits';
import {
  JURISDICTIONS,
  generateMarkdownSchedule,
  generateCsvExport,
} from './utils/exhibit-logic';
import {
  generateDirectPdf,
  exportStandalonePrintableHtml,
} from './utils/pdf-generator';
import {
  initAuth,
  googleSignIn,
  logout,
  getCurrentUser,
} from './services/workspaceAuth';
import { openGooglePicker } from './services/googleDriveService';
import { CheckCircle2 } from 'lucide-react';

export default function App() {
  const [jurisdiction, setJurisdiction] = useState<JurisdictionCode>('NBCA');
  const [setMode, setSetMode] = useState<ExhibitSetMode>('fresh50');
  const [exhibits, setExhibits] = useState<ExhibitItem[]>(FRESH_50_EXHIBITS);
  const [juratSettings, setJuratSettings] = useState<JuratSettings>(INITIAL_JURAT_SETTINGS);
  
  const [selectedIndex, setSelectedIndex] = useState<number>(0);
  const [selectedId, setSelectedId] = useState<string | null>(FRESH_50_EXHIBITS[0]?.id || null);
  const [previewMode, setPreviewMode] = useState<'motion' | 'all' | 'cover' | 'toc' | 'tab' | 'batch'>('all');
  const [activeView, setActiveView] = useState<'binder' | 'table'>('binder');

  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');

  // Batch Print Selection State
  const [batchSelectedIds, setBatchSelectedIds] = useState<string[]>(
    INITIAL_EXHIBITS.slice(0, 3).map((e) => e.id)
  );
  const [isBatchModalOpen, setIsBatchModalOpen] = useState<boolean>(false);
  const [batchIncludeCover, setIncludeCover] = useState<boolean>(false);
  const [batchIncludeToc, setIncludeToc] = useState<boolean>(false);
  const [batchPaginationMode, setBatchPaginationMode] = useState<'master' | 'continuous'>('master');

  // Modals
  const [isEditorOpen, setIsEditorOpen] = useState<boolean>(false);
  const [editorMode, setEditorMode] = useState<'add' | 'edit'>('add');
  const [editingExhibit, setEditingExhibit] = useState<ExhibitItem | null>(null);
  const [isSettingsOpen, setIsSettingsOpen] = useState<boolean>(false);

  // Google Workspace Modals & Auth State
  const [user, setUser] = useState<User | null>(getCurrentUser());
  const [isSigningIn, setIsSigningIn] = useState<boolean>(false);
  const [isDriveModalOpen, setIsDriveModalOpen] = useState<boolean>(false);
  const [isDocsModalOpen, setIsDocsModalOpen] = useState<boolean>(false);
  const [isGmailModalOpen, setIsGmailModalOpen] = useState<boolean>(false);

  // Toast / feedback message
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [isGeneratingPdf, setIsGeneratingPdf] = useState<boolean>(false);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 2500);
  };

  useEffect(() => {
    const unsubscribe = initAuth(
      (currentUser) => {
        setUser(currentUser);
      },
      () => {
        setUser(null);
      }
    );
    return () => {
      unsubscribe();
    };
  }, []);

  const handleSignIn = async () => {
    setIsSigningIn(true);
    try {
      const result = await googleSignIn();
      setUser(result.user);
      showToast(`Signed in as ${result.user.email || 'Google User'}`);
    } catch (err: any) {
      console.error('Sign-in failed:', err);
      // If popup was cancelled by user, gentle feedback
      if (err.code !== 'auth/popup-closed-by-user') {
        alert(`Google Sign-In error: ${err.message}`);
      }
    } finally {
      setIsSigningIn(false);
    }
  };

  const handleSignOut = async () => {
    try {
      await logout();
      setUser(null);
      showToast('Signed out of Google Workspace');
    } catch (err: any) {
      console.error('Sign-out failed:', err);
    }
  };

  const handleLaunchPicker = async () => {
    if (!user) {
      await handleSignIn();
      return;
    }

    try {
      showToast('Opening Google Drive Picker...');
      await openGooglePicker(
        (picked) => {
          handleAddExhibitFromDrive({
            title: picked.name.replace(/\.[^/.]+$/, ''),
            file: picked.name,
            date: new Date().toISOString().slice(0, 10),
            desc: `Selected via Google Picker: ${picked.name}`,
            rel: `Primary judicial exhibit selected directly from user Google Drive [ID: ${picked.id}]`,
            category: 'Evidence',
            pageCount: 1,
          });
          showToast(`Selected "${picked.name}" via Google Picker`);
        },
        () => {
          // Fallback to Drive modal browse tab
          setIsDriveModalOpen(true);
        }
      );
    } catch (err: any) {
      console.warn('Picker error:', err);
      setIsDriveModalOpen(true);
    }
  };

  const handleAddExhibitFromDrive = (partial: Partial<ExhibitItem>) => {
    const newExhibit: ExhibitItem = {
      id: `ex-drive-${Date.now()}`,
      title: partial.title || 'Drive Document',
      date: partial.date || new Date().toISOString().slice(0, 10),
      desc: partial.desc || 'Document synchronized from Google Drive',
      file: partial.file || 'document.pdf',
      rel: partial.rel || 'Evidence document imported from Google Drive',
      category: partial.category || 'Evidence',
      sha256: 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855',
      pageCount: partial.pageCount || 1,
    };
    setExhibits((prev) => [...prev, newExhibit]);
    setSelectedId(newExhibit.id);
    setSelectedIndex(exhibits.length);
  };

  const handleDownloadDirectPdf = async () => {
    try {
      setIsGeneratingPdf(true);
      showToast("Compiling official court PDF...");
      await new Promise((resolve) => setTimeout(resolve, 150));

      const sheets = Array.from(document.querySelectorAll<HTMLElement>('.court-sheet'));
      if (sheets.length === 0) {
        showToast("No court sheets found in active view.");
        setIsGeneratingPdf(false);
        return;
      }

      const filename = `${jurisdiction}_COURT_RECORD_${Date.now()}.pdf`;
      await generateDirectPdf(sheets, filename, (cur, total) => {
        showToast(`Rendering page ${cur} of ${total} to PDF...`);
      });

      showToast(`Court PDF saved: ${filename}`);
    } catch (err: any) {
      console.error("Direct PDF generation failed:", err);
      showToast("PDF rendering failed, falling back to browser print");
      window.print();
    } finally {
      setIsGeneratingPdf(false);
    }
  };

  const handleExportPrintableHtml = () => {
    const sheets = Array.from(document.querySelectorAll<HTMLElement>('.court-sheet'));
    if (sheets.length === 0) {
      showToast("No court sheets found to export");
      return;
    }
    const title = `Court Record — ${jurisdiction} File ${currentJurisdictionConfig.fileNumber}`;
    const filename = `${jurisdiction}_PRINTABLE_COURT_BUNDLE_${Date.now()}.html`;
    exportStandalonePrintableHtml(title, sheets, filename);
    showToast("Printable standalone HTML bundle downloaded");
  };

  const handleDownloadBatchPdf = async () => {
    setPreviewMode('batch');
    setActiveView('binder');
    setTimeout(async () => {
      await handleDownloadDirectPdf();
    }, 200);
  };

  const handleToggleBatchSelect = (id: string) => {
    setBatchSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleSelectAllBatch = () => {
    setBatchSelectedIds(exhibits.map((e) => e.id));
  };

  const handleClearAllBatch = () => {
    setBatchSelectedIds([]);
  };

  const handleSelectCategoryBatch = (category: string) => {
    const matching = exhibits.filter((e) => e.category === category).map((e) => e.id);
    setBatchSelectedIds((prev) => Array.from(new Set([...prev, ...matching])));
  };

  const handleConfirmBatchPrint = () => {
    if (batchSelectedIds.length === 0) {
      showToast("Please select at least 1 exhibit to print");
      return;
    }
    setPreviewMode('batch');
    setActiveView('binder');
    showToast(`Preparing print for ${batchSelectedIds.length} exhibits...`);
    setTimeout(() => {
      window.print();
    }, 150);
  };

  const handlePreviewBatch = () => {
    setPreviewMode('batch');
    setActiveView('binder');
    showToast(`Loaded Batch Excerpt view with ${batchSelectedIds.length} exhibits`);
  };

  const handleExportBatchMarkdown = () => {
    const selectedExhibits = exhibits.filter((e) => batchSelectedIds.includes(e.id));
    const md = generateMarkdownSchedule(
      currentJurisdictionConfig,
      juratSettings,
      selectedExhibits
    );
    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `EXHIBIT_BATCH_EXCERPT_${jurisdiction}_${Date.now()}.md`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast("Batch excerpt markdown schedule exported");
  };

  const currentJurisdictionConfig = JURISDICTIONS[jurisdiction];

  // Select Exhibit
  const handleSelectExhibit = (id: string, index: number) => {
    setSelectedId(id);
    setSelectedIndex(index);
    if (activeView === 'binder') {
      const el = document.getElementById(`ex-${index}`);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
      }
    }
  };

  // Reorder
  const handleMoveUp = (index: number) => {
    if (index <= 0) return;
    const newExhibits = [...exhibits];
    const temp = newExhibits[index - 1];
    newExhibits[index - 1] = newExhibits[index];
    newExhibits[index] = temp;
    setExhibits(newExhibits);
    setSelectedIndex(index - 1);
    setSelectedId(newExhibits[index - 1].id);
    showToast(`Tab moved up to Tab ${String.fromCharCode(65 + index - 1)}`);
  };

  const handleMoveDown = (index: number) => {
    if (index >= exhibits.length - 1) return;
    const newExhibits = [...exhibits];
    const temp = newExhibits[index + 1];
    newExhibits[index + 1] = newExhibits[index];
    newExhibits[index] = temp;
    setExhibits(newExhibits);
    setSelectedIndex(index + 1);
    setSelectedId(newExhibits[index + 1].id);
    showToast(`Tab moved down to Tab ${String.fromCharCode(65 + index + 1)}`);
  };

  // Add / Edit / Duplicate / Delete
  const handleOpenAdd = () => {
    setEditorMode('add');
    setEditingExhibit(null);
    setIsEditorOpen(true);
  };

  const handleOpenEdit = (exhibit: ExhibitItem) => {
    setEditorMode('edit');
    setEditingExhibit(exhibit);
    setIsEditorOpen(true);
  };

  const handleSaveExhibit = (item: ExhibitItem) => {
    if (editorMode === 'add') {
      setExhibits((prev) => [...prev, item]);
      setSelectedId(item.id);
      setSelectedIndex(exhibits.length);
      showToast(`Added Exhibit "${item.title}"`);
    } else {
      setExhibits((prev) =>
        prev.map((ex) => (ex.id === item.id ? item : ex))
      );
      showToast(`Updated Exhibit "${item.title}"`);
    }
  };

  const handleDuplicateExhibit = (exhibit: ExhibitItem) => {
    const duplicated: ExhibitItem = {
      ...exhibit,
      id: `ex-${Date.now()}`,
      title: `${exhibit.title} (Supplemental Copy)`,
      desc: `Duplicate copy: ${exhibit.desc}`,
    };
    const currentIdx = exhibits.findIndex((e) => e.id === exhibit.id);
    const newExhibits = [...exhibits];
    newExhibits.splice(currentIdx + 1, 0, duplicated);
    setExhibits(newExhibits);
    setSelectedId(duplicated.id);
    setSelectedIndex(currentIdx + 1);
    showToast(`Duplicated exhibit to Tab ${String.fromCharCode(65 + currentIdx + 1)}`);
  };

  const handleDeleteExhibit = (id: string) => {
    if (exhibits.length <= 1) {
      alert("At least one exhibit must remain in the Master Exhibit Queue.");
      return;
    }
    const idx = exhibits.findIndex((e) => e.id === id);
    const deletedTitle = exhibits[idx]?.title || 'Exhibit';
    const newExhibits = exhibits.filter((e) => e.id !== id);
    setExhibits(newExhibits);
    const nextIdx = Math.min(idx, newExhibits.length - 1);
    setSelectedIndex(nextIdx);
    setSelectedId(newExhibits[nextIdx]?.id || null);
    showToast(`Removed "${deletedTitle}" from queue`);
  };

  const handleQuickAdd = (preset: (typeof QUICK_EVIDENCE_PRESETS)[0]) => {
    const newExhibit: ExhibitItem = {
      id: `ex-${Date.now()}`,
      title: preset.title,
      date: '2026-10-24',
      desc: preset.desc,
      file: preset.file,
      rel: preset.rel,
      category: preset.category,
      sha256: 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855',
      pageCount: 2,
    };
    setExhibits((prev) => [...prev, newExhibit]);
    setSelectedId(newExhibit.id);
    setSelectedIndex(exhibits.length);
    showToast(`Quick added "${preset.title}"`);
  };

  const handleSwitchSetMode = (newMode: ExhibitSetMode) => {
    setSetMode(newMode);
    if (newMode === 'fresh50') {
      setExhibits(FRESH_50_EXHIBITS);
      setSelectedId(FRESH_50_EXHIBITS[0].id);
      setSelectedIndex(0);
      setBatchSelectedIds(FRESH_50_EXHIBITS.slice(0, 3).map((e) => e.id));
      showToast("Loaded FRESH 50 Master Exhibit Set (≤5 pages)");
    } else {
      setExhibits(GNB_1000_EXHIBITS);
      setSelectedId(GNB_1000_EXHIBITS[0].id);
      setSelectedIndex(0);
      setBatchSelectedIds(GNB_1000_EXHIBITS.slice(0, 3).map((e) => e.id));
      showToast("Loaded ALL-GNB 1000-Page Master 8-Tab Set");
    }
  };

  const handleAppendFromWorkstation = (newExhibit: ExhibitItem) => {
    setExhibits((prev) => [...prev, newExhibit]);
    setSelectedId(newExhibit.id);
    setSelectedIndex(exhibits.length);
    if (activeView === 'binder') {
      setTimeout(() => {
        const el = document.getElementById(`ex-${exhibits.length}`);
        if (el) el.scrollIntoView({ behavior: 'smooth' });
      }, 150);
    }
  };

  const handleResetDefaults = () => {
    if (window.confirm("Reset all exhibits and jurat configuration to court filing defaults?")) {
      const resetSet = setMode === 'fresh50' ? FRESH_50_EXHIBITS : GNB_1000_EXHIBITS;
      setExhibits(resetSet);
      setJuratSettings(INITIAL_JURAT_SETTINGS);
      setSelectedId(resetSet[0].id);
      setSelectedIndex(0);
      showToast("Reset to default judicial records");
    }
  };

  // Exports
  const handlePrint = () => {
    window.print();
  };

  const handleExportMarkdown = () => {
    const md = generateMarkdownSchedule(
      currentJurisdictionConfig,
      juratSettings,
      exhibits
    );
    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `EXHIBIT_SCHEDULE_${jurisdiction}_${Date.now()}.md`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast("Markdown schedule exported successfully");
  };

  const handleExportCsv = () => {
    const prefix = juratSettings.batesPrefixOverride || currentJurisdictionConfig.prefix;
    const csv = generateCsvExport(prefix, exhibits);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `EXHIBIT_INDEX_${jurisdiction}_${Date.now()}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast("CSV Court Index exported successfully");
  };

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col font-sans">
      {/* Top Application Header */}
      <Header
        currentJurisdiction={jurisdiction}
        onJurisdictionChange={setJurisdiction}
        onPrint={handlePrint}
        onDownloadPdf={handleDownloadDirectPdf}
        onExportHtml={handleExportPrintableHtml}
        isGeneratingPdf={isGeneratingPdf}
        onOpenBatchPrint={() => setIsBatchModalOpen(true)}
        batchSelectedCount={batchSelectedIds.length}
        onExportMarkdown={handleExportMarkdown}
        onExportCsv={handleExportCsv}
        onOpenSettings={() => setIsSettingsOpen(true)}
        onAddNew={handleOpenAdd}
        activeView={activeView}
        onViewChange={setActiveView}
        onResetDefaults={handleResetDefaults}
        exhibitCount={exhibits.length}
        user={user}
        isSigningIn={isSigningIn}
        onSignIn={handleSignIn}
        onSignOut={handleSignOut}
        onOpenDriveModal={() => setIsDriveModalOpen(true)}
        onOpenDocsModal={() => setIsDocsModalOpen(true)}
        onOpenGmailModal={() => setIsGmailModalOpen(true)}
        onLaunchPicker={handleLaunchPicker}
      />

      {/* Notice Banner: Jurisdiction Rule 39.01(5) Compliance & Active Set Switcher */}
      <NoticeBanner
        jurisdiction={currentJurisdictionConfig}
        setMode={setMode}
        onSwitchSetMode={handleSwitchSetMode}
        itemCount={exhibits.length}
      />

      {/* Interactive Document Ingestion & Auto-Extraction Workstation */}
      <DocumentIngestionWorkstation
        jurisdiction={currentJurisdictionConfig}
        batesPrefixOverride={juratSettings.batesPrefixOverride}
        onAppendExhibit={handleAppendFromWorkstation}
        nextIndex={exhibits.length}
        showToast={showToast}
      />

      {/* Main Workspace Layout */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 grid grid-cols-1 lg:grid-cols-[380px_1fr] gap-6">
        {/* Left Side: Exhibit Queue & Controls */}
        <div className="no-print w-full">
          <ExhibitQueue
            exhibits={exhibits}
            jurisdiction={currentJurisdictionConfig}
            batesPrefixOverride={juratSettings.batesPrefixOverride}
            selectedId={selectedId}
            selectedIds={batchSelectedIds}
            onToggleSelect={handleToggleBatchSelect}
            onOpenBatchModal={() => setIsBatchModalOpen(true)}
            onSelectExhibit={handleSelectExhibit}
            onMoveUp={handleMoveUp}
            onMoveDown={handleMoveDown}
            onEdit={handleOpenEdit}
            onDelete={handleDeleteExhibit}
            onDuplicate={handleDuplicateExhibit}
            onQuickAdd={handleQuickAdd}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            selectedCategory={selectedCategory}
            onCategoryChange={setSelectedCategory}
          />
        </div>

        {/* Right Side: Court Preview or Schedule Table */}
        <div className="w-full min-w-0">
          {activeView === 'binder' ? (
            <CourtPreviewPane
              exhibits={exhibits}
              jurisdiction={currentJurisdictionConfig}
              settings={juratSettings}
              selectedIndex={selectedIndex}
              previewMode={previewMode}
              onPreviewModeChange={setPreviewMode}
              onSelectTab={(idx) => {
                setSelectedIndex(idx);
                setSelectedId(exhibits[idx]?.id || null);
              }}
              batchSelectedIds={batchSelectedIds}
              batchIncludeCover={batchIncludeCover}
              batchIncludeToc={batchIncludeToc}
              batchPaginationMode={batchPaginationMode}
              onOpenBatchModal={() => setIsBatchModalOpen(true)}
            />
          ) : (
            <ScheduleTableView
              exhibits={exhibits}
              jurisdiction={currentJurisdictionConfig}
              batesPrefixOverride={juratSettings.batesPrefixOverride}
              onEditExhibit={handleOpenEdit}
              onDeleteExhibit={handleDeleteExhibit}
              onMoveUp={handleMoveUp}
              onMoveDown={handleMoveDown}
              onViewInSheet={(idx) => {
                setSelectedIndex(idx);
                setSelectedId(exhibits[idx]?.id || null);
                setActiveView('binder');
                setPreviewMode('tab');
              }}
              onExportCsv={handleExportCsv}
              onExportMarkdown={handleExportMarkdown}
            />
          )}
        </div>
      </main>

      {/* Toast Notification */}
      {toastMessage && (
        <div className="no-print fixed bottom-5 right-5 z-50 bg-slate-900 text-white text-xs font-semibold px-4 py-2.5 rounded-xl shadow-xl border border-slate-700 flex items-center gap-2 animate-in fade-in slide-in-from-bottom-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Google Workspace Modals */}
      <GoogleDriveModal
        isOpen={isDriveModalOpen}
        onClose={() => setIsDriveModalOpen(false)}
        jurisdiction={currentJurisdictionConfig}
        onAddExhibitFromDrive={handleAddExhibitFromDrive}
        showToast={showToast}
        user={user}
        onSignIn={handleSignIn}
      />

      <GoogleDocsModal
        isOpen={isDocsModalOpen}
        onClose={() => setIsDocsModalOpen(false)}
        jurisdiction={currentJurisdictionConfig}
        settings={juratSettings}
        exhibits={exhibits}
        showToast={showToast}
        user={user}
        onSignIn={handleSignIn}
      />

      <GmailServiceModal
        isOpen={isGmailModalOpen}
        onClose={() => setIsGmailModalOpen(false)}
        jurisdiction={currentJurisdictionConfig}
        settings={juratSettings}
        exhibits={exhibits}
        showToast={showToast}
        user={user}
        onSignIn={handleSignIn}
      />

      {/* Batch Print Modal */}
      <BatchPrintModal
        isOpen={isBatchModalOpen}
        onClose={() => setIsBatchModalOpen(false)}
        exhibits={exhibits}
        jurisdiction={currentJurisdictionConfig}
        settings={juratSettings}
        selectedIds={batchSelectedIds}
        onToggleSelect={handleToggleBatchSelect}
        onSelectAll={handleSelectAllBatch}
        onClearAll={handleClearAllBatch}
        onSelectCategory={handleSelectCategoryBatch}
        includeCover={batchIncludeCover}
        setIncludeCover={setIncludeCover}
        includeToc={batchIncludeToc}
        setIncludeToc={setIncludeToc}
        pageNumberingMode={batchPaginationMode}
        setPageNumberingMode={setBatchPaginationMode}
        onConfirmPrint={handleConfirmBatchPrint}
        onDownloadBatchPdf={handleDownloadBatchPdf}
        isGeneratingBatchPdf={isGeneratingPdf}
        onPreviewBatch={handlePreviewBatch}
        onExportBatchMarkdown={handleExportBatchMarkdown}
      />

      {/* Exhibit Editor Modal */}
      <ExhibitEditorModal
        isOpen={isEditorOpen}
        onClose={() => setIsEditorOpen(false)}
        onSave={handleSaveExhibit}
        initialData={editingExhibit}
        mode={editorMode}
      />

      {/* Jurat Settings Modal */}
      <JuratSettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        settings={juratSettings}
        onSave={(updated) => {
          setJuratSettings(updated);
          showToast("Jurat and commissioner settings updated");
        }}
      />
    </div>
  );
}
