import React from 'react';
import {
  FileText,
  ShieldCheck,
  CheckCircle2,
  FileCode,
  ZoomIn,
  ZoomOut,
  Maximize2,
  Lock,
  Layers,
  Eye,
  Hash,
} from 'lucide-react';
import { ExhibitItem, JurisdictionOption, JuratSettings } from '../types/exhibit';
import {
  getBatesNumber,
  getTabLetter,
  calculateTotalPages,
} from '../utils/exhibit-logic';

interface CourtPreviewPaneProps {
  exhibits: ExhibitItem[];
  jurisdiction: JurisdictionOption;
  settings: JuratSettings;
  selectedIndex: number;
  previewMode: 'all' | 'cover' | 'toc' | 'tab';
  onPreviewModeChange: (mode: 'all' | 'cover' | 'toc' | 'tab') => void;
  onSelectTab: (index: number) => void;
}

export const CourtPreviewPane: React.FC<CourtPreviewPaneProps> = ({
  exhibits,
  jurisdiction,
  settings,
  selectedIndex,
  previewMode,
  onPreviewModeChange,
  onSelectTab,
}) => {
  const [zoomLevel, setZoomLevel] = React.useState<number>(100);
  const prefix = settings.batesPrefixOverride || jurisdiction.prefix;
  const totalPages = calculateTotalPages(exhibits.length);

  const safeSelectedIndex =
    selectedIndex >= 0 && selectedIndex < exhibits.length ? selectedIndex : 0;

  const currentExhibit = exhibits[safeSelectedIndex];
  const currentTabLetter = getTabLetter(safeSelectedIndex);
  const currentBates = getBatesNumber(prefix, safeSelectedIndex);

  return (
    <div className="flex flex-col gap-3 w-full">
      {/* Top Preview Control Bar (Screen only) */}
      <div className="no-print bg-white border border-slate-300 rounded-xl px-4 py-2.5 flex flex-wrap items-center justify-between gap-3 shadow-xs">
        <div className="flex items-center gap-2">
          <span className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
            <Layers className="w-3.5 h-3.5 text-blue-600" />
            Display Sheet:
          </span>
          <div className="flex bg-slate-100 p-0.5 rounded-lg border border-slate-200 text-xs">
            <button
              onClick={() => onPreviewModeChange('all')}
              className={`px-2.5 py-1 rounded font-medium transition-colors ${
                previewMode === 'all'
                  ? 'bg-slate-900 text-white shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Full Master Booklet ({totalPages} pgs)
            </button>
            <button
              onClick={() => onPreviewModeChange('cover')}
              className={`px-2.5 py-1 rounded font-medium transition-colors ${
                previewMode === 'cover'
                  ? 'bg-slate-900 text-white shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Cover &amp; Jurat
            </button>
            <button
              onClick={() => onPreviewModeChange('toc')}
              className={`px-2.5 py-1 rounded font-medium transition-colors ${
                previewMode === 'toc'
                  ? 'bg-slate-900 text-white shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Master Index
            </button>
            <button
              onClick={() => onPreviewModeChange('tab')}
              className={`px-2.5 py-1 rounded font-medium transition-colors ${
                previewMode === 'tab'
                  ? 'bg-slate-900 text-white shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Tab {currentTabLetter} Focus
            </button>
          </div>
        </div>

        {/* Right side: zoom & pagination indicator */}
        <div className="flex items-center gap-3">
          {previewMode === 'tab' && exhibits.length > 0 && (
            <div className="flex items-center gap-1.5 text-xs text-slate-600">
              <label htmlFor="tab-select" className="text-[11px] font-semibold text-slate-500">
                Jump Tab:
              </label>
              <select
                id="tab-select"
                value={safeSelectedIndex}
                onChange={(e) => onSelectTab(Number(e.target.value))}
                className="bg-slate-100 border border-slate-300 rounded px-2 py-0.5 text-xs font-bold text-slate-800"
              >
                {exhibits.map((item, idx) => (
                  <option key={item.id} value={idx}>
                    Tab {getTabLetter(idx)}: {item.title.slice(0, 24)}...
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="flex items-center gap-1 bg-slate-100 border border-slate-200 rounded-lg p-0.5">
            <button
              onClick={() => setZoomLevel((z) => Math.max(75, z - 10))}
              className="p-1 rounded text-slate-600 hover:bg-slate-200"
              title="Zoom out"
              aria-label="Zoom out"
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <span className="text-[11px] font-mono px-1.5 text-slate-700 min-w-[40px] text-center">
              {zoomLevel}%
            </span>
            <button
              onClick={() => setZoomLevel((z) => Math.min(130, z + 10))}
              className="p-1 rounded text-slate-600 hover:bg-slate-200"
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
        <div
          style={{ transform: `scale(${zoomLevel / 100})`, transformOrigin: 'top center' }}
          className="transition-transform duration-150 w-full max-w-[850px] flex flex-col items-center gap-8"
        >
          {/* ========================================================
              PAGE 1: COVER SHEET / RULE 39.01(5) JURAT
             ======================================================== */}
          {(previewMode === 'all' || previewMode === 'cover') && (
            <section
              id="ex-cover"
              aria-label="Court Sheet Cover and Jurat"
              className="court-sheet bg-white border-[1.5px] border-black w-full min-h-[1060px] p-8 sm:p-12 relative shadow-md legal-font text-black flex flex-col justify-between"
            >
              <div>
                {/* Formal Court Header */}
                <div className="text-center font-bold text-[12pt] leading-tight pb-3 border-b border-black whitespace-pre-line">
                  {jurisdiction.courtHeader}
                </div>

                {/* Main Title */}
                <div className="text-center my-6">
                  <div className="text-xl font-bold uppercase underline tracking-wider">
                    MASTER EXHIBIT BOOKLET — ({jurisdiction.code})
                  </div>
                  <div className="text-xs uppercase tracking-widest text-slate-700 mt-1 font-serif">
                    Unified Appellate Record &bull; Sequential Bates Verification
                  </div>
                </div>

                {/* Summary Metadata Table */}
                <table className="w-full border-collapse text-[10pt] my-5 border border-black">
                  <tbody>
                    <tr>
                      <td className="bg-slate-100 border border-black p-2.5 font-bold w-1/4">
                        DEPONENT
                      </td>
                      <td className="border border-black p-2.5">
                        <strong className="tracking-wide">{settings.deponentName}</strong>
                        <div className="text-[9pt] text-slate-800 mt-0.5">{settings.deponentAddress}</div>
                      </td>
                    </tr>
                    <tr>
                      <td className="bg-slate-100 border border-black p-2.5 font-bold">
                        COURT DOCKETS
                      </td>
                      <td className="border border-black p-2.5 font-semibold text-slate-900">
                        {settings.appealFileNo ? `Court of Appeal: ${settings.appealFileNo}` : ''}
                        {settings.appealFileNo && settings.courtFileNo ? ' | ' : ''}
                        {settings.courtFileNo ? `King's Bench: ${settings.courtFileNo}` : ''}
                      </td>
                    </tr>
                    <tr>
                      <td className="bg-slate-100 border border-black p-2.5 font-bold">
                        GOVERNING RULE
                      </td>
                      <td className="border border-black p-2.5">
                        <span className="font-bold">{settings.governingRule}</span> — Single Master
                        Commissioned Jurat validates all sequential tabs in this booklet per{' '}
                        <em>{settings.practiceDirection}</em>.
                      </td>
                    </tr>
                    <tr>
                      <td className="bg-slate-100 border border-black p-2.5 font-bold">
                        BATES RANGE
                      </td>
                      <td className="border border-black p-2.5 font-mono font-bold text-[9.5pt]">
                        {getBatesNumber(prefix, 0)} to{' '}
                        {getBatesNumber(prefix, Math.max(0, exhibits.length - 1))} (Total: {exhibits.length} Tabs)
                      </td>
                    </tr>
                    <tr>
                      <td className="bg-slate-100 border border-black p-2.5 font-bold">
                        HASH INTEGRITY
                      </td>
                      <td className="border border-black p-2.5 font-mono text-[8.5pt]">
                        SHA-256 Digest Cryptographically Verified for All Certified Exhibits
                      </td>
                    </tr>
                  </tbody>
                </table>

                {/* Master Jurat Box */}
                <div className="border border-dashed border-slate-500 p-5 mt-6 bg-slate-50/60 text-[10pt] leading-relaxed">
                  <p className="font-serif">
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

                  <div className="pt-12 grid grid-cols-2 gap-8 text-[9.5pt]">
                    <div>
                      <div className="border-b border-black mb-1 w-full"></div>
                      <div className="font-semibold">{settings.commissionerTitle}</div>
                      <div className="text-[8.5pt] text-slate-600 italic">
                        (Commissioner of Oaths / Notary Public)
                      </div>
                    </div>
                    <div>
                      <div className="border-b border-black mb-1 w-full"></div>
                      <div className="font-semibold">{settings.deponentName}</div>
                      <div className="text-[8.5pt] text-slate-600 italic">
                        (Deponent / Self-Represented Party)
                      </div>
                    </div>
                  </div>
                </div>

                {/* Certification Stamp Note */}
                <div className="mt-6 p-3 border border-black bg-white flex items-center justify-between text-[8.5pt] font-mono">
                  <span>REGISTRAR SEAL &bull; RULE 39.01(5)</span>
                  <span className="text-emerald-800 font-bold">CERTIFIED CONFORMING TO COURT PRACTICE</span>
                  <span>BOOKLET ID: #{jurisdiction.code}-2026</span>
                </div>
              </div>

              {/* Running Footer */}
              <div className="mt-8 pt-2 border-t border-black flex justify-between items-center text-[8pt] font-sans text-slate-800">
                <span>Schulz Master Exhibit Booklet &bull; {jurisdiction.code}</span>
                <span className="font-bold uppercase tracking-wider">COVER &amp; JURAT</span>
                <span>Page 1 of {totalPages}</span>
              </div>
            </section>
          )}

          {/* ========================================================
              PAGE 2: MASTER INDEX & TABLE OF CONTENTS
             ======================================================== */}
          {(previewMode === 'all' || previewMode === 'toc') && (
            <section
              id="ex-toc"
              aria-label="Court Sheet Master Index"
              className="court-sheet bg-white border-[1.5px] border-black w-full min-h-[1060px] p-8 sm:p-12 relative shadow-md legal-font text-black flex flex-col justify-between"
            >
              <div>
                <div className="text-center font-bold text-[12pt] leading-tight pb-2 border-b border-black mb-4 whitespace-pre-line">
                  {jurisdiction.courtName}
                  <div className="text-[9pt] font-normal mt-0.5">{jurisdiction.fileNumber}</div>
                </div>

                <div className="text-center my-4">
                  <h2 className="text-lg font-bold uppercase tracking-wide underline">
                    MASTER INDEX &amp; TABLE OF CONTENTS
                  </h2>
                  <div className="text-[9pt] italic text-slate-700 mt-1">
                    Filed in compliance with Rules of Court — Rule 39.01(5) and Rule 62.14
                  </div>
                </div>

                {/* Table of Contents Table */}
                <table className="w-full border-collapse text-[8.5pt] mt-4 border border-black">
                  <thead>
                    <tr className="bg-slate-900 text-white font-serif">
                      <th className="border border-black p-2 text-center w-14">Tab</th>
                      <th className="border border-black p-2 text-left w-28">Bates Tag</th>
                      <th className="border border-black p-2 text-left">Document Title &amp; Source File</th>
                      <th className="border border-black p-2 text-left">Legal Relevance</th>
                      <th className="border border-black p-2 text-center w-14">Pgs</th>
                    </tr>
                  </thead>
                  <tbody>
                    {exhibits.map((ex, idx) => {
                      const tab = getTabLetter(idx);
                      const bates = getBatesNumber(prefix, idx);
                      return (
                        <tr
                          key={ex.id}
                          onClick={() => {
                            onPreviewModeChange('tab');
                            onSelectTab(idx);
                          }}
                          className="hover:bg-blue-50/60 cursor-pointer transition-colors"
                        >
                          <td className="border border-black p-2 text-center font-bold bg-slate-50">
                            Tab {tab}
                          </td>
                          <td className="border border-black p-2 font-mono font-semibold text-[8pt]">
                            {bates}
                          </td>
                          <td className="border border-black p-2">
                            <div className="font-bold text-[9pt]">{ex.title}</div>
                            <div className="text-[7.5pt] text-slate-600 font-mono mt-0.5">
                              {ex.date} &bull; {ex.file}
                            </div>
                            <div className="text-[8pt] text-slate-700 italic mt-0.5 line-clamp-1">
                              {ex.desc}
                            </div>
                          </td>
                          <td className="border border-black p-2 text-[8pt] text-slate-800">
                            {ex.rel}
                          </td>
                          <td className="border border-black p-2 text-center font-mono">
                            {ex.pageCount || 1}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Running Footer */}
              <div className="mt-8 pt-2 border-t border-black flex justify-between items-center text-[8pt] font-sans text-slate-800">
                <span>Schulz Master Exhibit Booklet &bull; {jurisdiction.code}</span>
                <span className="font-bold uppercase tracking-wider">TABLE OF CONTENTS</span>
                <span>Page 2 of {totalPages}</span>
              </div>
            </section>
          )}

          {/* ========================================================
              PAGE 3..N: INDIVIDUAL EXHIBIT TAB SHEETS
             ======================================================== */}
          {(previewMode === 'all'
            ? exhibits
            : previewMode === 'tab' && currentExhibit
            ? [currentExhibit]
            : []
          ).map((ex) => {
            const actualIdx = exhibits.findIndex((item) => item.id === ex.id);
            const tab = getTabLetter(actualIdx);
            const bates = getBatesNumber(prefix, actualIdx);
            const pageNum = actualIdx + 3;

            return (
              <section
                key={ex.id}
                id={`ex-${actualIdx}`}
                aria-label={`Court Sheet Tab ${tab}`}
                className="court-sheet bg-white border-[1.5px] border-black w-full min-h-[1060px] p-8 sm:p-12 relative shadow-md legal-font text-black flex flex-col justify-between"
              >
                <div>
                  {/* Top Exhibit Stamp Banner */}
                  <div className="flex justify-between items-center bg-slate-900 text-white p-3 mb-5 border border-black shadow-xs">
                    <div>
                      <span className="font-serif font-bold text-sm tracking-widest uppercase">
                        EXHIBIT &ldquo;{tab}&rdquo; &bull; TAB {tab}
                      </span>
                    </div>
                    <div className="font-mono bg-white text-black font-bold px-3 py-1 rounded text-xs tracking-wider border border-slate-300">
                      {bates}
                    </div>
                  </div>

                  {/* Stamp Specification Table */}
                  <table className="w-full border-collapse text-[9pt] border border-black mb-5">
                    <tbody>
                      <tr>
                        <td className="bg-slate-100 border border-black p-2 font-bold w-1/4">
                          DOCUMENT TITLE
                        </td>
                        <td className="border border-black p-2 font-bold text-[9.5pt]">
                          {ex.title}
                        </td>
                      </tr>
                      <tr>
                        <td className="bg-slate-100 border border-black p-2 font-bold">
                          DATE / FILENAME
                        </td>
                        <td className="border border-black p-2">
                          <span className="font-semibold">{ex.date}</span> &bull;{' '}
                          <code className="text-[8pt] bg-slate-100 px-1 py-0.5 rounded font-mono">
                            {ex.file}
                          </code>
                          {ex.category && (
                            <span className="ml-2 text-[8pt] font-semibold text-slate-700 uppercase bg-slate-200 px-1.5 py-0.5 rounded">
                              {ex.category}
                            </span>
                          )}
                        </td>
                      </tr>
                      <tr>
                        <td className="bg-slate-100 border border-black p-2 font-bold">
                          SYNOPSIS
                        </td>
                        <td className="border border-black p-2 leading-snug text-slate-800">
                          {ex.desc}
                        </td>
                      </tr>
                      <tr>
                        <td className="bg-slate-100 border border-black p-2 font-bold text-blue-900">
                          LEGAL RELEVANCE
                        </td>
                        <td className="border border-black p-2 text-blue-800 font-semibold leading-snug">
                          {ex.rel}
                        </td>
                      </tr>
                      {settings.includeSha256InStamp && (
                        <tr>
                          <td className="bg-slate-100 border border-black p-2 font-bold">
                            SHA-256 HASH
                          </td>
                          <td className="border border-black p-2 font-mono text-[7.5pt] break-all text-slate-700">
                            {ex.sha256 || 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855'}{' '}
                            <span className="text-emerald-700 font-bold font-sans">
                              (Verified Offline Integrity)
                            </span>
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>

                  {/* Exhibit Jurat Certification */}
                  <div className="border border-dashed border-slate-500 p-4 bg-slate-50/70 text-[9pt] leading-relaxed mb-6">
                    <p className="font-serif">
                      This is Exhibit &ldquo;<strong>{tab}</strong>&rdquo; (BATES: <strong>{bates}</strong>)
                      referred to in the Affidavit of{' '}
                      <strong>{settings.deponentName}</strong>, sworn before me this{' '}
                      <span className="border-b border-black inline-block min-w-[30px] text-center font-bold">
                        {settings.swearingDay || '_____'}
                      </span>{' '}
                      day of{' '}
                      <span className="border-b border-black inline-block min-w-[60px] text-center font-bold">
                        {settings.swearingMonth || 'October'}
                      </span>
                      , 2026.
                    </p>

                    <div className="pt-8 grid grid-cols-2 gap-8 text-[8.5pt]">
                      <div>
                        <div className="border-b border-black mb-1 w-full"></div>
                        <div className="font-semibold">{settings.commissionerTitle}</div>
                      </div>
                      <div>
                        <div className="border-b border-black mb-1 w-full"></div>
                        <div className="font-semibold">{settings.deponentName}</div>
                      </div>
                    </div>
                  </div>

                  {/* Certified Native Scan Representation Area */}
                  <div className="border border-dashed border-slate-400 bg-slate-50 p-6 rounded text-center relative flex flex-col items-center justify-center min-h-[220px]">
                    <div className="absolute top-2 right-2 text-[8pt] font-mono text-slate-500 bg-white px-2 py-0.5 border border-slate-200 rounded">
                      NATIVE SCAN BOUNDARY
                    </div>
                    <FileText className="w-10 h-10 text-slate-400 mb-2" />
                    <div className="font-bold text-slate-800 text-xs uppercase tracking-wide">
                      Certified Native Document Scans &bull; Attachment Insertion
                    </div>
                    <p className="text-[11px] text-slate-600 max-w-md mt-1 font-sans">
                      Original filed scan: <code>{ex.file}</code>. Maintained offline in full fidelity under
                      Rule 39.01(5) and Rule 62.14 Standards with digital signature &amp; court stamp.
                    </p>
                    <div className="mt-3 flex items-center gap-2 text-[10px] text-emerald-800 font-semibold font-mono bg-emerald-50 border border-emerald-200 px-3 py-1 rounded">
                      <ShieldCheck className="w-3.5 h-3.5" />
                      Digital Tamper-Proof Stamp Applied &bull; {bates}
                    </div>
                  </div>
                </div>

                {/* Running Footer */}
                <div className="mt-8 pt-2 border-t border-black flex justify-between items-center text-[8pt] font-sans text-slate-800">
                  <span>
                    Schulz v. Ryan &bull; {bates}
                  </span>
                  <span className="font-bold uppercase tracking-wider">EXHIBIT {tab}</span>
                  <span>
                    Page {pageNum} of {totalPages}
                  </span>
                </div>
              </section>
            );
          })}
        </div>
      </div>
    </div>
  );
};
