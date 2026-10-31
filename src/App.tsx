import React, { useState } from 'react';
import { Header } from './components/Header';
import { ExhibitQueue } from './components/ExhibitQueue';
import { CourtPreviewPane } from './components/CourtPreviewPane';
import { ExhibitEditorModal } from './components/ExhibitEditorModal';
import { JuratSettingsModal } from './components/JuratSettingsModal';
import { ScheduleTableView } from './components/ScheduleTableView';
import { ExhibitItem, JurisdictionCode, JuratSettings } from './types/exhibit';
import {
  INITIAL_EXHIBITS,
  INITIAL_JURAT_SETTINGS,
  QUICK_EVIDENCE_PRESETS,
} from './data/default-exhibits';
import {
  JURISDICTIONS,
  generateMarkdownSchedule,
  generateCsvExport,
} from './utils/exhibit-logic';
import { AlertCircle, FileCheck, CheckCircle2 } from 'lucide-react';

export default function App() {
  const [jurisdiction, setJurisdiction] = useState<JurisdictionCode>('NBCA');
  const [exhibits, setExhibits] = useState<ExhibitItem[]>(INITIAL_EXHIBITS);
  const [juratSettings, setJuratSettings] = useState<JuratSettings>(INITIAL_JURAT_SETTINGS);
  
  const [selectedIndex, setSelectedIndex] = useState<number>(0);
  const [selectedId, setSelectedId] = useState<string | null>(INITIAL_EXHIBITS[0]?.id || null);
  const [previewMode, setPreviewMode] = useState<'all' | 'cover' | 'toc' | 'tab'>('all');
  const [activeView, setActiveView] = useState<'binder' | 'table'>('binder');

  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');

  // Modals
  const [isEditorOpen, setIsEditorOpen] = useState<boolean>(false);
  const [editorMode, setEditorMode] = useState<'add' | 'edit'>('add');
  const [editingExhibit, setEditingExhibit] = useState<ExhibitItem | null>(null);
  const [isSettingsOpen, setIsSettingsOpen] = useState<boolean>(false);

  // Toast / feedback message
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 2500);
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

  const handleResetDefaults = () => {
    if (window.confirm("Reset all exhibits and jurat configuration to court filing defaults?")) {
      setExhibits(INITIAL_EXHIBITS);
      setJuratSettings(INITIAL_JURAT_SETTINGS);
      setSelectedId(INITIAL_EXHIBITS[0].id);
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
        onExportMarkdown={handleExportMarkdown}
        onExportCsv={handleExportCsv}
        onOpenSettings={() => setIsSettingsOpen(true)}
        onAddNew={handleOpenAdd}
        activeView={activeView}
        onViewChange={setActiveView}
        onResetDefaults={handleResetDefaults}
        exhibitCount={exhibits.length}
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
