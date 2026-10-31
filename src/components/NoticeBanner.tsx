import React from 'react';
import { ShieldCheck, Layers, FileSpreadsheet } from 'lucide-react';
import { JurisdictionOption, ExhibitSetMode } from '../types/exhibit';

interface NoticeBannerProps {
  jurisdiction: JurisdictionOption;
  setMode: ExhibitSetMode;
  onSwitchSetMode: (mode: ExhibitSetMode) => void;
  itemCount: number;
}

export const NoticeBanner: React.FC<NoticeBannerProps> = ({
  jurisdiction,
  setMode,
  onSwitchSetMode,
  itemCount,
}) => {
  return (
    <div className="no-print max-w-7xl mx-auto px-4 pt-4">
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 text-slate-200 text-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4 shadow-md">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span
              id="jurisdiction-notice-label"
              className="text-amber-400 font-bold uppercase text-xs tracking-wide flex items-center gap-1.5"
            >
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              {jurisdiction.notice ||
                `${jurisdiction.courtName} — Rule 39.01(5) Compliance`}
            </span>
            <span className="text-[10px] bg-slate-800 text-slate-300 border border-slate-700 px-2 py-0.5 rounded font-mono">
              {jurisdiction.fileNumber}
            </span>
          </div>
          <p className="text-slate-300 text-xs leading-relaxed max-w-3xl">
            Single Master Jurat on Cover Page validates all sequential exhibits. Pinpoint citations
            used for voluminous records rather than bulk-dumping. Form 37A &amp; Rule 39.01(5) uniform
            standards enforced.
          </p>
        </div>

        {/* Set Mode Controls & Active Badge */}
        <div className="flex items-center gap-3 shrink-0 flex-wrap">
          <div className="flex items-center bg-slate-950 p-1 rounded-lg border border-slate-800 text-xs">
            <button
              id="btn-fresh"
              type="button"
              onClick={() => onSwitchSetMode('fresh50')}
              className={`px-3 py-1.5 rounded-md font-semibold text-xs transition-all flex items-center gap-1.5 ${
                setMode === 'fresh50'
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>FRESH 50 Set (≤5 Pgs)</span>
            </button>
            <button
              id="btn-gnb"
              type="button"
              onClick={() => onSwitchSetMode('gnb1000')}
              className={`px-3 py-1.5 rounded-md font-semibold text-xs transition-all flex items-center gap-1.5 ${
                setMode === 'gnb1000'
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
              }`}
            >
              <FileSpreadsheet className="w-3.5 h-3.5" />
              <span>ALL-GNB 1000-Page (8-Tab)</span>
            </button>
          </div>

          <div className="bg-slate-950 px-3 py-1.5 rounded-lg border border-slate-800 font-mono text-xs whitespace-nowrap">
            Active Set:{' '}
            <span id="active-title-label" className="text-emerald-400 font-bold">
              {setMode === 'fresh50'
                ? `FRESH 50 MASTER EXHIBIT SET (${itemCount} Surgical Exhibits)`
                : `ALL-GNB 1000-PAGE MASTER 8-TAB SET (${itemCount} Tabs)`}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
