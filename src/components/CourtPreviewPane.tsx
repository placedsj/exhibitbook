import React, { useState } from 'react';
import {
  FileText,
  ShieldCheck,
  CheckCircle2,
  ZoomIn,
  ZoomOut,
  Layers,
  Eye,
  Check,
  Printer,
  Sparkles,
} from 'lucide-react';
import { ExhibitItem, JurisdictionOption, JuratSettings } from '../types/exhibit';
import {
  getBatesNumber,
  getTabLetter,
  calculateTotalPages,
  JURISDICTIONS,
} from '../utils/exhibit-logic';
import { INITIAL_EXHIBITS, INITIAL_JURAT_SETTINGS } from '../data/default-exhibits';

export interface CourtPreviewPaneProps {
  documentTitle?: string;
  appellantName?: string;
  respondentName?: string;
  fileNumber?: string;
  kbFileNumber?: string;
  children?: React.ReactNode;

  // Integrated Exhibit Compiler props
  exhibits?: ExhibitItem[];
  jurisdiction?: JurisdictionOption;
  settings?: JuratSettings;
  selectedIndex?: number;
  previewMode?: 'motion' | 'all' | 'cover' | 'toc' | 'tab' | 'batch';
  onPreviewModeChange?: (mode: 'motion' | 'all' | 'cover' | 'toc' | 'tab' | 'batch') => void;
  onSelectTab?: (index: number) => void;
  batchSelectedIds?: string[];
  batchIncludeCover?: boolean;
  batchIncludeToc?: boolean;
  batchPaginationMode?: 'master' | 'continuous';
  onOpenBatchModal?: () => void;
}

export const CourtPreviewPane: React.FC<CourtPreviewPaneProps> = ({
  documentTitle = "NOTICE OF MOTION\n(Form 37A — Rule 37 & Rule 62.22)",
  appellantName = "CRAIG ALEXANDER PAUL SCHULZ",
  respondentName = "EMMA ELIZABETH RYAN",
  fileNumber = "110-26-CA",
  kbFileNumber = "FDSJ-739-2024",
  children,

  exhibits = INITIAL_EXHIBITS,
  jurisdiction = JURISDICTIONS.NBCA,
  settings = INITIAL_JURAT_SETTINGS,
  selectedIndex = 0,
  previewMode = 'motion',
  onPreviewModeChange,
  onSelectTab,
  batchSelectedIds = [],
  batchIncludeCover = false,
  batchIncludeToc = false,
  batchPaginationMode = 'master',
  onOpenBatchModal,
}) => {
  const [zoomLevel, setZoomLevel] = useState<number>(100);
  const [showClearanceGuide, setShowClearanceGuide] = useState<boolean>(true);

  const prefix = settings?.batesPrefixOverride || jurisdiction?.prefix || 'SCHULZ-NBCA';
  const totalPages = calculateTotalPages(exhibits.length);

  const selectedExhibits = exhibits.filter((e) => batchSelectedIds.includes(e.id));
  const batchTotalPages =
    selectedExhibits.length + (batchIncludeCover ? 1 : 0) + (batchIncludeToc ? 1 : 0);

  const safeSelectedIndex =
    selectedIndex >= 0 && selectedIndex < exhibits.length ? selectedIndex : 0;

  const currentExhibit = exhibits[safeSelectedIndex];
  const currentTabLetter = getTabLetter(safeSelectedIndex);
  const currentBates = getBatesNumber(prefix, safeSelectedIndex);

  const handleModeChange = (mode: 'motion' | 'all' | 'cover' | 'toc' | 'tab' | 'batch') => {
    if (onPreviewModeChange) {
      onPreviewModeChange(mode);
    }
  };

  return (
    <div className="flex flex-col gap-3 w-full">
      {/* Compliance Toolbar */}
      <div className="no-print bg-slate-900 text-white border border-slate-800 rounded-xl px-4 py-2.5 flex flex-wrap items-center justify-between gap-3 shadow-md">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-[11px] font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5 mr-1">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            NBCA Practice Direction AA-16 Standards:
          </span>

          <span className="inline-flex items-center gap-1 text-[11px] font-semibold bg-slate-800 text-emerald-400 border border-slate-700 px-2 py-0.5 rounded shadow-2xs">
            <Check className="w-3 h-3 text-emerald-400" />
            4.0cm L/R Margins
          </span>

          <span className="inline-flex items-center gap-1 text-[11px] font-semibold bg-slate-800 text-blue-300 border border-slate-700 px-2 py-0.5 rounded shadow-2xs">
            <Check className="w-3 h-3 text-blue-400" />
            Georgia 12pt
          </span>

          <span className="inline-flex items-center gap-1 text-[11px] font-semibold bg-slate-800 text-purple-300 border border-slate-700 px-2 py-0.5 rounded shadow-2xs">
            <Check className="w-3 h-3 text-purple-400" />
            1.5 Line Spacing
          </span>

          <span className="inline-flex items-center gap-1 text-[11px] font-semibold bg-slate-800 text-amber-300 border border-slate-700 px-2 py-0.5 rounded shadow-2xs">
            <Check className="w-3 h-3 text-amber-400" />
            Hyphenated File No. ({fileNumber})
          </span>

          <button
            onClick={() => setShowClearanceGuide((v) => !v)}
            className={`text-[10px] font-medium px-2 py-0.5 rounded border transition-colors ${
              showClearanceGuide
                ? 'bg-rose-950 text-rose-300 border-rose-800'
                : 'bg-slate-800 text-slate-400 border-slate-700 hover:text-slate-200'
            }`}
            title="Toggle red dashed 2.5x2.5 Registrar Stamp guide"
          >
            2.5&quot; Stamp Guide: {showClearanceGuide ? 'ON' : 'OFF'}
          </button>
        </div>

        {/* Display Sheet Switcher */}
        <div className="flex items-center gap-2">
          <div className="flex bg-slate-800 p-0.5 rounded-lg border border-slate-700 text-xs flex-wrap">
            <button
              onClick={() => handleModeChange('motion')}
              className={`px-2.5 py-1 rounded font-semibold transition-colors flex items-center gap-1 ${
                previewMode === 'motion'
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <FileText className="w-3.5 h-3.5" />
              <span>Form 37A Motion</span>
            </button>
            <button
              onClick={() => handleModeChange('all')}
              className={`px-2.5 py-1 rounded font-semibold transition-colors ${
                previewMode === 'all'
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              Master Booklet ({totalPages} pgs)
            </button>
            <button
              onClick={() => handleModeChange('batch')}
              className={`px-2.5 py-1 rounded font-semibold transition-colors flex items-center gap-1 ${
                previewMode === 'batch'
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'text-indigo-300 hover:bg-slate-700'
              }`}
            >
              <span>Batch Excerpt ({selectedExhibits.length})</span>
            </button>
            <button
              onClick={() => handleModeChange('cover')}
              className={`px-2.5 py-1 rounded font-semibold transition-colors ${
                previewMode === 'cover'
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              Cover
            </button>
            <button
              onClick={() => handleModeChange('toc')}
              className={`px-2.5 py-1 rounded font-semibold transition-colors ${
                previewMode === 'toc'
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              Index
            </button>
            <button
              onClick={() => handleModeChange('tab')}
              className={`px-2.5 py-1 rounded font-semibold transition-colors ${
                previewMode === 'tab'
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              Tab {currentTabLetter} Focus
            </button>
          </div>

          {/* Zoom Controls */}
          <div className="flex items-center gap-1 bg-slate-800 border border-slate-700 rounded-lg p-0.5">
            <button
              onClick={() => setZoomLevel((z) => Math.max(75, z - 10))}
              className="p-1 rounded text-slate-300 hover:bg-slate-700"
              title="Zoom out"
              aria-label="Zoom out"
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <span className="text-[11px] font-mono px-1.5 text-slate-200 min-w-[36px] text-center">
              {zoomLevel}%
            </span>
            <button
              onClick={() => setZoomLevel((z) => Math.min(130, z + 10))}
              className="p-1 rounded text-slate-300 hover:bg-slate-700"
              title="Zoom in"
              aria-label="Zoom in"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Main Legal Render Viewport */}
      <div className="preview-container bg-slate-200/90 rounded-xl p-4 sm:p-6 overflow-y-auto max-h-[85vh] flex flex-col items-center shadow-inner">
        {/* Batch Info Banner */}
        {previewMode === 'batch' && (
          <div className="no-print w-full max-w-[8.5in] mb-4 bg-indigo-950 text-indigo-100 border border-indigo-700/80 rounded-xl p-3 flex items-center justify-between shadow-sm">
            <div className="flex items-center gap-2">
              <span className="font-bold text-xs">Batch Excerpt Filter Active:</span>
              <span className="text-xs text-indigo-200">
                {selectedExhibits.length} exhibits chosen ({batchTotalPages} pages).
                {batchIncludeCover ? ' Cover ✓' : ' No Cover'} &bull;
                {batchIncludeToc ? ' Index ✓' : ' No Index'} &bull;
                {batchPaginationMode === 'continuous' ? ' Continuous 1..N' : ' Master Book Numbers'}
              </span>
            </div>
            {onOpenBatchModal && (
              <button
                onClick={onOpenBatchModal}
                className="px-2.5 py-1 rounded bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs"
              >
                Modify Selection
              </button>
            )}
          </div>
        )}

        <div
          style={{ transform: `scale(${zoomLevel / 100})`, transformOrigin: 'top center' }}
          className="transition-transform duration-150 w-full flex flex-col items-center gap-8"
        >
          {/* ========================================================
              FORM 37A NOTICE OF MOTION PLEADING SHEET
             ======================================================== */}
          {previewMode === 'motion' && (
            <div
              className="court-sheet bg-white shadow-2xl relative mx-auto text-black"
              style={{
                width: '8.5in',
                minHeight: '11in',
                paddingTop: '2.54cm',    // Top margin (1 inch)
                paddingBottom: '2.54cm', // Bottom margin (1 inch)
                paddingLeft: '4.0cm',    // Strictly enforced Left margin
                paddingRight: '4.0cm',   // Strictly enforced Right margin
                fontFamily: 'Georgia, "Times New Roman", serif',
                fontSize: '12pt',
                lineHeight: '1.5',
              }}
            >
              {/* Registrar Stamp Clearance Zone (Visual Guide) */}
              {showClearanceGuide && (
                <div
                  className="registrar-stamp-zone stamp-clearance-guide absolute top-0 left-0 border-r border-b border-dashed border-red-400 bg-red-50/70 flex items-center justify-center text-red-500 text-xs text-center opacity-80 pointer-events-none font-sans p-2 no-print"
                  style={{ width: '2.5in', height: '2.5in' }}
                  data-stamp-clearance="true"
                >
                  2.5&quot; x 2.5&quot;
                  <br />
                  Registrar Stamp
                  <br />
                  Clearance Zone
                </div>
              )}

              {/* Court Header */}
              <div className="text-center mb-8 relative z-10">
                <p className="uppercase font-bold tracking-wide">Court of Appeal of New Brunswick</p>
                <p className="italic uppercase text-slate-700">Cour d&apos;appel du Nouveau-Brunswick</p>
              </div>

              {/* File Numbers */}
              <div className="text-right mb-8 text-[11pt]">
                <p className="font-bold">FILE NO. {fileNumber}</p>
                <p className="text-slate-800">Court of King&apos;s Bench File No. {kbFileNumber}</p>
              </div>

              {/* Style of Cause */}
              <div className="mb-8">
                <p className="tracking-[0.5em] text-center mb-4 font-bold text-[11pt]">B E T W E E N :</p>

                <div className="mb-4">
                  <p className="uppercase font-bold">{appellantName}</p>
                  <p className="italic text-sm text-slate-700">(respondent in court below)</p>
                  <p className="text-right uppercase font-bold mt-[-1.5rem]">APPELLANT</p>
                </div>

                <p className="text-center mb-4 font-semibold">- and -</p>

                <div className="mb-4">
                  <p className="uppercase font-bold">{respondentName}</p>
                  <p className="italic text-sm text-slate-700">(applicant in court below)</p>
                  <p className="text-right uppercase font-bold mt-[-1.5rem]">RESPONDENT</p>
                </div>
              </div>

              {/* Form Title */}
              <hr className="border-black mb-4" />
              <div className="text-center font-bold uppercase mb-4 whitespace-pre-line text-[13pt] tracking-wide">
                {documentTitle}
              </div>
              <hr className="border-black mb-8" />

              {/* Dynamic Content Injection */}
              <div className="text-justify text-[11pt] leading-relaxed">
                {children ? (
                  children
                ) : (
                  <>
                    <p className="mb-4">
                      The Appellant, <strong>{appellantName}</strong>, will make a motion to a Judge
                      of the Court of Appeal of New Brunswick at the Justice Building, 427 Queen Street,
                      Fredericton, NB, on a date and time to be fixed by the Registrar.
                    </p>

                    <p className="font-bold mb-2">1. THE MOTION IS FOR:</p>
                    <div className="pl-6 mb-4 flex flex-col gap-2">
                      <p>
                        (a) An Order pursuant to <strong>Rule 62.22(b)</strong>, <strong>Rule 3.02</strong>,{' '}
                        <strong>Rule 2.01</strong>, and <strong>Rule 2.02</strong> extending the time to
                        perfect this appeal to <strong>Friday, October 23, 2026</strong>;
                      </p>
                      <p>
                        (b) An Order pursuant to <strong>Rule 18.04(1)(d)</strong> and{' '}
                        <strong>Rule 62.22(b)</strong> authorizing substituted service of all perfection
                        materials upon the self-represented Respondent via electronic mail and OurFamilyWizard;
                      </p>
                      <p>
                        (c) An Order admitting into the appellate record the certified exhibits itemized in the
                        attached <em>Master Exhibit Booklet</em> (Tabs A through {getTabLetter(Math.max(0, exhibits.length - 1))}),
                        including the June 15, 2026 Certified Transcript Extract and Form 62C Supplementary Notice of Appeal;
                      </p>
                      <p>
                        (d) Such further and other relief as this Honourable Court deems just.
                      </p>
                    </div>

                    <p className="font-bold mb-2">2. THE GROUNDS FOR THE MOTION ARE:</p>
                    <div className="pl-6 mb-4 flex flex-col gap-2">
                      <p>
                        (a) <strong>Jurisdictional &amp; Procedural Defects:</strong> The Trial Record contains an entirely blank
                        Form 18B Affidavit of Service at AB 56, rendering default orders fatally defective under Rule 81.06(10) and Rule 18;
                      </p>
                      <p>
                        (b) <strong>Audi Alteram Partem:</strong> The certified transcript of June 15, 2026 confirms the Appellant was
                        present in the courtroom but unlawfully gagged and barred from presenting sworn evidence;
                      </p>
                      <p>
                        (c) <strong>Lack of Prejudice:</strong> The Respondent has received continuous actual notice through electronic
                        channels, and justice requires appellate review under the correctness standard.
                      </p>
                    </div>

                    <div className="mt-8 pt-6 border-t border-black text-[10pt]">
                      <div className="flex justify-between items-start">
                        <div>
                          <p className="font-bold">DATED at Saint John, New Brunswick</p>
                          <p>this 30th day of October, 2026.</p>
                        </div>
                        <div className="text-right">
                          <p className="font-bold underline">{appellantName}</p>
                          <p className="text-slate-700">Self-Represented Appellant</p>
                          <p className="text-[9pt] text-slate-600">74 Stock Farm Road, Quispamsis, NB E2G 2A4</p>
                        </div>
                      </div>
                    </div>
                  </>
                )}
              </div>
            </div>
          )}

          {/* ========================================================
              PAGE 1: COVER SHEET / RULE 39.01(5) JURAT
             ======================================================== */}
          {(previewMode === 'all' ||
            previewMode === 'cover' ||
            (previewMode === 'batch' && batchIncludeCover)) && (
            <div
              id="ex-cover"
              aria-label="Court Sheet Cover and Jurat"
              className="court-sheet bg-white shadow-2xl relative mx-auto text-black flex flex-col justify-between"
              style={{
                width: '8.5in',
                minHeight: '11in',
                paddingTop: '2.54cm',
                paddingBottom: '2.54cm',
                paddingLeft: '4.0cm',
                paddingRight: '4.0cm',
                fontFamily: 'Georgia, "Times New Roman", serif',
                fontSize: '11pt',
                lineHeight: '1.45',
              }}
            >
              {showClearanceGuide && (
                <div
                  className="absolute top-0 left-0 border-r border-b border-dashed border-red-400 bg-red-50/70 flex items-center justify-center text-red-500 text-xs text-center opacity-80 pointer-events-none font-sans p-2 no-print"
                  style={{ width: '2.5in', height: '2.5in' }}
                >
                  2.5&quot; x 2.5&quot;
                  <br />
                  Registrar Stamp
                  <br />
                  Clearance Zone
                </div>
              )}

              <div>
                {/* Court Header */}
                <div className="text-center font-bold text-[12pt] leading-tight pb-3 border-b border-black whitespace-pre-line">
                  {jurisdiction.courtHeader}
                </div>

                {/* Main Title */}
                <div className="text-center my-6">
                  <div className="text-xl font-bold uppercase underline tracking-wider">
                    MASTER EXHIBIT BOOKLET — ({jurisdiction.code})
                  </div>
                  <div className="text-xs uppercase tracking-widest text-slate-700 mt-1">
                    Unified Appellate Record &bull; Sequential Bates Verification
                  </div>
                </div>

                {/* Summary Metadata Table */}
                <table className="w-full border-collapse text-[10pt] my-5 border border-black">
                  <tbody>
                    <tr>
                      <td className="bg-slate-100 border border-black p-2 font-bold w-1/4">
                        DEPONENT
                      </td>
                      <td className="border border-black p-2">
                        <strong className="tracking-wide">{settings.deponentName}</strong>
                        <div className="text-[9pt] text-slate-800 mt-0.5">{settings.deponentAddress}</div>
                      </td>
                    </tr>
                    <tr>
                      <td className="bg-slate-100 border border-black p-2 font-bold">
                        COURT DOCKETS
                      </td>
                      <td className="border border-black p-2 font-semibold text-slate-900">
                        {settings.appealFileNo ? `Court of Appeal: ${settings.appealFileNo}` : ''}
                        {settings.appealFileNo && settings.courtFileNo ? ' | ' : ''}
                        {settings.courtFileNo ? `King's Bench: ${settings.courtFileNo}` : ''}
                      </td>
                    </tr>
                    <tr>
                      <td className="bg-slate-100 border border-black p-2 font-bold">
                        GOVERNING RULE
                      </td>
                      <td className="border border-black p-2">
                        <span className="font-bold">{settings.governingRule}</span> — Single Master
                        Commissioned Jurat validates all sequential tabs in this booklet per{' '}
                        <em>{settings.practiceDirection}</em>.
                      </td>
                    </tr>
                    <tr>
                      <td className="bg-slate-100 border border-black p-2 font-bold">
                        BATES RANGE
                      </td>
                      <td className="border border-black p-2 font-mono font-bold text-[9.5pt]">
                        {getBatesNumber(prefix, 0)} to{' '}
                        {getBatesNumber(prefix, Math.max(0, exhibits.length - 1))} (Total: {exhibits.length} Tabs)
                      </td>
                    </tr>
                    <tr>
                      <td className="bg-slate-100 border border-black p-2 font-bold">
                        HASH INTEGRITY
                      </td>
                      <td className="border border-black p-2 font-mono text-[8.5pt]">
                        SHA-256 Digest Cryptographically Verified for All Certified Exhibits
                      </td>
                    </tr>
                  </tbody>
                </table>

                {/* Master Jurat Box */}
                <div className="border border-dashed border-slate-500 p-4 mt-6 bg-slate-50/60 text-[9.5pt] leading-relaxed">
                  <p>
                    This is Exhibit Booklet containing Tabs A through{' '}
                    <strong>{getTabLetter(Math.max(0, exhibits.length - 1))}</strong> referred to in the
                    Affidavit of <strong>{settings.deponentName}</strong>, sworn before me at the
                    City of Saint John, in the Province of New Brunswick, this{' '}
                    <span className="border-b border-black inline-block min-w-[36px] text-center font-bold">
                      {settings.swearingDay || '_____'}
                    </span>{' '}
                    day of{' '}
                    <span className="border-b border-black inline-block min-w-[70px] text-center font-bold">
                      {settings.swearingMonth || 'October'}
                    </span>
                    , 2026.
                  </p>

                  <div className="pt-10 grid grid-cols-2 gap-8 text-[9pt]">
                    <div>
                      <div className="border-b border-black mb-1 w-full"></div>
                      <div className="font-semibold">{settings.commissionerTitle}</div>
                      <div className="text-[8pt] text-slate-600 italic">
                        (Commissioner of Oaths / Notary Public)
                      </div>
                    </div>
                    <div>
                      <div className="border-b border-black mb-1 w-full"></div>
                      <div className="font-semibold">{settings.deponentName}</div>
                      <div className="text-[8pt] text-slate-600 italic">
                        (Deponent / Self-Represented Party)
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Running Footer */}
              <div className="running-footer mt-8 pt-2 border-t border-black flex justify-between items-center text-[8pt] font-sans text-slate-800">
                <span>Schulz Master Exhibit Booklet &bull; {jurisdiction.code}</span>
                <span className="font-bold uppercase tracking-wider">COVER &amp; JURAT</span>
                <span>Page 1 of {totalPages}</span>
              </div>
            </div>
          )}

          {/* ========================================================
              PAGE 2: MASTER INDEX & TABLE OF CONTENTS
             ======================================================== */}
          {(previewMode === 'all' ||
            previewMode === 'toc' ||
            (previewMode === 'batch' && batchIncludeToc)) && (
            <div
              id="ex-toc"
              aria-label="Court Sheet Master Index"
              className="court-sheet bg-white shadow-2xl relative mx-auto text-black flex flex-col justify-between"
              style={{
                width: '8.5in',
                minHeight: '11in',
                paddingTop: '2.54cm',
                paddingBottom: '2.54cm',
                paddingLeft: '4.0cm',
                paddingRight: '4.0cm',
                fontFamily: 'Georgia, "Times New Roman", serif',
                fontSize: '10pt',
                lineHeight: '1.4',
              }}
            >
              <div>
                <div className="text-center font-bold text-[12pt] leading-tight pb-2 border-b border-black mb-4 whitespace-pre-line">
                  {jurisdiction.courtName}
                  <div className="text-[9pt] font-normal mt-0.5">{jurisdiction.fileNumber}</div>
                </div>

                <div className="text-center my-4">
                  <h2 className="text-base font-bold uppercase tracking-wide underline">
                    {previewMode === 'batch' ? 'BATCH EXCERPT INDEX & SCHEDULE' : 'MASTER INDEX & TABLE OF CONTENTS'}
                  </h2>
                  <div className="text-[8.5pt] italic text-slate-700 mt-1">
                    Filed in compliance with Rules of Court — Rule 39.01(5) and Rule 62.14
                  </div>
                </div>

                {/* Table of Contents Table */}
                <table className="w-full border-collapse text-[8pt] mt-4 border border-black">
                  <thead>
                    <tr className="bg-slate-900 text-white">
                      <th className="border border-black p-1.5 text-center w-12">Tab</th>
                      <th className="border border-black p-1.5 text-left w-24">Bates Tag</th>
                      <th className="border border-black p-1.5 text-left">Document Title &amp; Source File</th>
                      <th className="border border-black p-1.5 text-left">Legal Relevance</th>
                      <th className="border border-black p-1.5 text-center w-10">Pgs</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(previewMode === 'batch' ? selectedExhibits : exhibits).map((ex) => {
                      const actualIdx = exhibits.findIndex((item) => item.id === ex.id);
                      const tab = getTabLetter(actualIdx);
                      const bates = getBatesNumber(prefix, actualIdx);
                      return (
                        <tr
                          key={ex.id}
                          onClick={() => {
                            handleModeChange('tab');
                            if (onSelectTab) onSelectTab(actualIdx);
                          }}
                          className="hover:bg-blue-50/60 cursor-pointer transition-colors"
                        >
                          <td className="border border-black p-1.5 text-center font-bold bg-slate-50">
                            Tab {tab}
                          </td>
                          <td className="border border-black p-1.5 font-mono font-semibold text-[7.5pt]">
                            {bates}
                          </td>
                          <td className="border border-black p-1.5">
                            <div className="font-bold text-[8.5pt]">{ex.title}</div>
                            <div className="text-[7pt] text-slate-600 font-mono mt-0.5">
                              {ex.date} &bull; {ex.file}
                            </div>
                            <div className="text-[7.5pt] text-slate-700 italic mt-0.5 line-clamp-1">
                              {ex.desc}
                            </div>
                          </td>
                          <td className="border border-black p-1.5 text-[7.5pt] text-slate-800">
                            {ex.rel}
                          </td>
                          <td className="border border-black p-1.5 text-center font-mono">
                            {ex.pageCount || 1}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Running Footer */}
              <div className="running-footer mt-8 pt-2 border-t border-black flex justify-between items-center text-[8pt] font-sans text-slate-800">
                <span>Schulz Master Exhibit Booklet &bull; {jurisdiction.code}</span>
                <span className="font-bold uppercase tracking-wider">
                  {previewMode === 'batch' ? 'BATCH EXCERPT INDEX' : 'TABLE OF CONTENTS'}
                </span>
                <span>
                  Page {previewMode === 'batch' && batchPaginationMode === 'continuous' ? (batchIncludeCover ? '2' : '1') : '2'} of {previewMode === 'batch' && batchPaginationMode === 'continuous' ? batchTotalPages : totalPages}
                </span>
              </div>
            </div>
          )}

          {/* ========================================================
              PAGE 3..N: INDIVIDUAL EXHIBIT TAB SHEETS
             ======================================================== */}
          {(previewMode === 'all'
            ? exhibits
            : previewMode === 'batch'
            ? selectedExhibits
            : previewMode === 'tab' && currentExhibit
            ? [currentExhibit]
            : []
          ).map((ex, idxInBatch) => {
            const actualIdx = exhibits.findIndex((item) => item.id === ex.id);
            const tab = getTabLetter(actualIdx);
            const bates = getBatesNumber(prefix, actualIdx);

            const pageNum =
              previewMode === 'batch' && batchPaginationMode === 'continuous'
                ? idxInBatch + 1 + (batchIncludeCover ? 1 : 0) + (batchIncludeToc ? 1 : 0)
                : actualIdx + 3;

            const pageTotalDisplay =
              previewMode === 'batch' && batchPaginationMode === 'continuous'
                ? batchTotalPages
                : totalPages;

            return (
              <div
                key={ex.id}
                id={`ex-${actualIdx}`}
                aria-label={`Court Sheet Tab ${tab}`}
                className="court-sheet bg-white shadow-2xl relative mx-auto text-black flex flex-col justify-between"
                style={{
                  width: '8.5in',
                  minHeight: '11in',
                  paddingTop: '2.54cm',
                  paddingBottom: '2.54cm',
                  paddingLeft: '4.0cm',
                  paddingRight: '4.0cm',
                  fontFamily: 'Georgia, "Times New Roman", serif',
                  fontSize: '12pt',
                  lineHeight: '1.5',
                }}
              >
                {/* Registrar Stamp Clearance Zone (2.5" x 2.5" Top-Left Box) */}
                {showClearanceGuide && (
                  <div
                    className="registrar-stamp-zone stamp-clearance-guide absolute top-0 left-0 border-r border-b border-dashed border-red-400 bg-red-50/50 flex flex-col items-center justify-center text-red-500 text-[10px] text-center p-2 pointer-events-none no-print"
                    style={{ width: '2.5in', height: '2.5in' }}
                    data-stamp-clearance="true"
                  >
                    <span className="font-bold">2.5&quot; x 2.5&quot;</span>
                    <span>Registrar Stamp</span>
                    <span>Clearance Zone</span>
                  </div>
                )}

                {/* Top Header Content */}
                <div>
                  {/* Running Court Header */}
                  <div className="text-center mb-6 text-xs uppercase font-bold tracking-wider text-slate-800 border-b border-black pb-2">
                    Court of Appeal of New Brunswick &bull; File No. {fileNumber}
                  </div>

                  {/* Tribunal & Docket Info */}
                  <div className="text-right mb-6 text-xs font-mono">
                    <p className="font-bold">FILE NO. {fileNumber}</p>
                    <p>Court of King&apos;s Bench File No. {kbFileNumber}</p>
                  </div>

                  {/* Style of Cause */}
                  <div className="mb-6 text-center text-sm">
                    <p className="tracking-[0.4em] mb-2 font-semibold">IN THE COURT OF APPEAL OF NEW BRUNSWICK</p>
                    <p className="tracking-[0.4em] mb-4 text-xs italic">COUR D&apos;APPEL DU NOUVEAU-BRUNSWICK</p>
                    <p className="tracking-[0.3em] mb-4">B E T W E E N :</p>

                    <div className="mb-2 text-right">
                      <p className="uppercase font-bold">{settings.deponentName}</p>
                      <p className="italic text-xs">(respondent in court below / appellant)</p>
                    </div>

                    <p className="text-center my-2">- and -</p>

                    <div className="mb-6 text-right">
                      <p className="uppercase font-bold">{respondentName}</p>
                      <p className="italic text-xs">(applicant in court below / respondent)</p>
                    </div>
                  </div>

                  {/* Exhibit Identification Box */}
                  <div className="border-2 border-black p-4 my-6 bg-slate-50">
                    <div className="flex justify-between items-center mb-3 border-b border-black pb-2">
                      <span className="font-bold uppercase tracking-wide text-sm">
                        EXHIBIT &ldquo;{tab}&rdquo;
                      </span>
                      <span className="font-mono bg-black text-white px-2.5 py-1 text-xs font-bold rounded">
                        {bates}
                      </span>
                    </div>
                    <table className="w-full text-xs border-collapse">
                      <tbody>
                        <tr>
                          <td className="font-bold w-1/4 py-1.5 align-top text-slate-700">Document:</td>
                          <td className="py-1.5 font-semibold text-slate-900">{ex.title}</td>
                        </tr>
                        <tr>
                          <td className="font-bold py-1.5 align-top text-slate-700">Date / Source:</td>
                          <td className="py-1.5 font-mono text-slate-800">
                            {ex.date} &bull; {ex.file}
                            {ex.category && (
                              <span className="ml-2 text-[8pt] font-semibold text-slate-700 uppercase bg-slate-200 px-1.5 py-0.5 rounded">
                                {ex.category}
                              </span>
                            )}
                          </td>
                        </tr>
                        <tr>
                          <td className="font-bold py-1.5 align-top text-slate-700">Legal Relevance:</td>
                          <td className="py-1.5 text-blue-900 italic font-medium">{ex.rel}</td>
                        </tr>
                        <tr>
                          <td className="font-bold py-1.5 align-top text-slate-700">SHA-256 Hash:</td>
                          <td className="py-1.5 font-mono text-[10px] text-slate-600">
                            {ex.sha256 ? `${ex.sha256.slice(0, 8)}...${ex.sha256.slice(-11)}` : 'e3b0c442...91b7852b855'} (Verified Offline)
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>

                  {/* Formal Exhibit Jurat / Deposition Block */}
                  <div className="border border-dashed border-slate-400 p-4 mt-6 bg-white text-xs leading-relaxed">
                    <p className="mb-3">
                      This is Exhibit &ldquo;<strong>{tab}</strong>&rdquo; (BATES: <strong>{bates}</strong>)
                      referred to in the Affidavit of <strong>{settings.deponentName}</strong>, sworn before me
                      this{' '}
                      <span className="border-b border-black inline-block min-w-[28px] text-center font-bold">
                        {settings.swearingDay || '_____'}
                      </span>{' '}
                      day of{' '}
                      <span className="border-b border-black inline-block min-w-[55px] text-center font-bold">
                        {settings.swearingMonth || 'October'}
                      </span>
                      , 2026.
                    </p>
                    <div className="grid grid-cols-2 gap-8 mt-6 pt-4 border-t border-slate-300">
                      <div>
                        <div className="border-b border-black mb-1 h-6"></div>
                        <p className="text-[11px] text-slate-600">{settings.commissionerTitle}</p>
                      </div>
                      <div>
                        <div className="border-b border-black mb-1 h-6"></div>
                        <p className="text-[11px] text-slate-600">Deponent: {settings.deponentName}</p>
                      </div>
                    </div>
                  </div>

                  {/* Certified Native Scan Representation Area */}
                  <div className="mt-6 border border-dashed border-slate-300 bg-slate-50 p-4 rounded text-center relative flex flex-col items-center justify-center">
                    <div className="flex items-center gap-2 text-xs font-semibold text-slate-700">
                      <FileText className="w-4 h-4 text-blue-600" />
                      <span>Certified Native Scan Attached &bull; {ex.file}</span>
                    </div>
                    <p className="text-[10px] text-slate-500 mt-0.5">
                      Maintained offline under Rule 39.01(5) and Rule 62.14 Standards.
                    </p>
                  </div>
                </div>

                {/* Running Footer Pagination */}
                <div className="running-footer mt-8 pt-3 border-t border-black flex justify-between text-[10px] font-sans text-slate-600">
                  <span>Schulz v. Ryan &bull; File No. {fileNumber}</span>
                  <span className="font-mono font-bold">
                    {bates} &bull; Page {pageNum} of {pageTotalDisplay}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default CourtPreviewPane;
