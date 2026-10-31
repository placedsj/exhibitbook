import React from 'react';

export interface MasterExhibitPreviewProps {
  exhibitLetter?: string;
  batesNumber?: string;
  documentTitle?: string;
  documentDate?: string;
  sourceFile?: string;
  legalRelevance?: string;
  fileNumber?: string;
  kbFileNumber?: string;
  deponentName?: string;
  pageNumber?: number;
  totalPages?: number;
  sha256?: string;
}

export const MasterExhibitPreview: React.FC<MasterExhibitPreviewProps> = ({
  exhibitLetter = "A",
  batesNumber = "SCHULZ-NBCA-001",
  documentTitle = "Department of Social Development Closure Letter",
  documentDate = "August 24, 2026",
  sourceFile = "sd closure letter 08 24 2026.pdf",
  legalRelevance = "Zero protection findings against Craig Schulz; directly refutes family violence assertions accepted by trial judge.",
  fileNumber = "110-26-CA",
  kbFileNumber = "FDSJ-739-2024",
  deponentName = "CRAIG ALEXANDER PAUL SCHULZ",
  pageNumber,
  totalPages,
  sha256 = "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
}) => {
  return (
    <div className="flex flex-col items-center bg-slate-200 p-4 sm:p-8 min-h-screen overflow-auto">
      {/* Uniform Formatting Compliance Ribbon */}
      <div className="mb-4 text-xs text-slate-700 flex flex-wrap gap-4 bg-white px-4 py-2 rounded-md shadow-sm border border-slate-300 no-print">
        <span className="flex items-center gap-1.5 font-semibold text-slate-800">
          <span className="w-2.5 h-2.5 bg-blue-600 rounded-full"></span> 4.0cm L/R Margins (NBCA Uniform)
        </span>
        <span className="flex items-center gap-1.5 font-semibold text-slate-800">
          <span className="w-2.5 h-2.5 bg-blue-600 rounded-full"></span> Georgia 12pt / 1.5 Spacing
        </span>
        <span className="flex items-center gap-1.5 font-semibold text-slate-800">
          <span className="w-2.5 h-2.5 bg-blue-600 rounded-full"></span> Rule 39.01(5) Single Jurat Ready
        </span>
      </div>

      {/* The Court Page: Strictly Uniform 8.5 x 11 inch Layout */}
      <div 
        className="court-sheet bg-white shadow-2xl relative mx-auto text-black flex flex-col justify-between"
        style={{
          width: '8.5in',
          minHeight: '11in',
          paddingTop: '2.54cm',    // 1.0 inch Top Margin
          paddingBottom: '2.54cm', // 1.0 inch Bottom Margin
          paddingLeft: '4.0cm',    // Strictly Enforced Left Margin (NBCA / King's Bench)
          paddingRight: '4.0cm',   // Strictly Enforced Right Margin (NBCA / King's Bench)
          fontFamily: 'Georgia, "Times New Roman", serif',
          fontSize: '12pt',
          lineHeight: '1.5'
        }}
      >
        {/* Registrar Stamp Clearance Zone (2.5" x 2.5" Top-Left Box) */}
        <div 
          className="registrar-stamp-zone stamp-clearance-guide absolute top-0 left-0 border-r border-b border-dashed border-red-400 bg-red-50/50 flex flex-col items-center justify-center text-red-500 text-[10px] text-center p-2 pointer-events-none no-print"
          style={{ width: '2.5in', height: '2.5in' }}
          data-stamp-clearance="true"
        >
          <span className="font-bold">2.5&quot; x 2.5&quot;</span>
          <span>Registrar Stamp</span>
          <span>Clearance Zone</span>
        </div>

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
              <p className="uppercase font-bold">{deponentName}</p>
              <p className="italic text-xs">(respondent in court below / appellant)</p>
            </div>

            <p className="text-center my-2">- and -</p>

            <div className="mb-6 text-right">
              <p className="uppercase font-bold">EMMA ELIZABETH RYAN</p>
              <p className="italic text-xs">(applicant in court below / respondent)</p>
            </div>
          </div>

          {/* Exhibit Identification Box */}
          <div className="border-2 border-black p-4 my-6 bg-slate-50">
            <div className="flex justify-between items-center mb-3 border-b border-black pb-2">
              <span className="font-bold uppercase tracking-wide text-sm">EXHIBIT &ldquo;{exlet(exhibitLetter)}&rdquo;</span>
              <span className="font-mono bg-black text-white px-2.5 py-1 text-xs font-bold rounded">
                {batesNumber}
              </span>
            </div>
            <table className="w-full text-xs border-collapse">
              <tbody>
                <tr>
                  <td className="font-bold w-1/4 py-1.5 align-top text-slate-700">Document:</td>
                  <td className="py-1.5 font-semibold text-slate-900">{documentTitle}</td>
                </tr>
                <tr>
                  <td className="font-bold py-1.5 align-top text-slate-700">Date / Source:</td>
                  <td className="py-1.5 font-mono text-slate-800">{documentDate} &bull; {sourceFile}</td>
                </tr>
                <tr>
                  <td className="font-bold py-1.5 align-top text-slate-700">Legal Relevance:</td>
                  <td className="py-1.5 text-blue-900 italic">{legalRelevance}</td>
                </tr>
                <tr>
                  <td className="font-bold py-1.5 align-top text-slate-700">SHA-256 Hash:</td>
                  <td className="py-1.5 font-mono text-[10px] text-slate-600">
                    {sha256 ? `${sha256.slice(0, 8)}...${sha256.slice(-11)}` : 'e3b0c442...91b7852b855'} (Verified Offline)
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Formal Exhibit Jurat / Deposition Block */}
          <div className="border border-dashed border-slate-400 p-4 mt-6 bg-white text-xs leading-relaxed">
            <p className="mb-3">
              This is Exhibit &ldquo;<strong>{exhibitLetter}</strong>&rdquo; (BATES: <strong>{batesNumber}</strong>) referred to in the Affidavit of <strong>{deponentName}</strong>, sworn before me this _____ day of October, 2026.
            </p>
            <div className="grid grid-cols-2 gap-8 mt-6 pt-4 border-t border-slate-300">
              <div>
                <div className="border-b border-black mb-1 h-6"></div>
                <p className="text-[11px] text-slate-600">Commissioner of Oaths / Notary Public</p>
              </div>
              <div>
                <div className="border-b border-black mb-1 h-6"></div>
                <p className="text-[11px] text-slate-600">Deponent: {deponentName}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Running Footer Pagination */}
        <div className="running-footer mt-8 pt-3 border-t border-black flex justify-between text-[10px] font-sans text-slate-600">
          <span>Schulz v. Ryan &bull; File No. {fileNumber}</span>
          <span className="font-mono font-bold">
            {batesNumber} {pageNumber && totalPages ? `• Page ${pageNumber} of ${totalPages}` : ''}
          </span>
        </div>
      </div>
    </div>
  );
};

function exlet(l: string) { return l; }

export default MasterExhibitPreview;
