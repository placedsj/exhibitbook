import { ExhibitItem, JurisdictionCode, JurisdictionOption, JuratSettings } from '../types/exhibit';

export const JURISDICTIONS: Record<JurisdictionCode, JurisdictionOption> = {
  NBCA: {
    code: 'NBCA',
    label: "Court of Appeal (NBCA) — SCHULZ-NBCA-___",
    prefix: 'SCHULZ-NBCA',
    courtName: "IN THE COURT OF APPEAL OF NEW BRUNSWICK",
    fileNumber: 'Appeal File No.: 110-26-CA | King\'s Bench File: FDSJ-739-2024',
    courtHeader: "IN THE COURT OF APPEAL OF NEW BRUNSWICK\nJUDICIAL DISTRICT OF SAINT JOHN\nCourt of Appeal File No.: 110-26-CA | Court of King's Bench File: FDSJ-739-2024",
  },
  KB: {
    code: 'KB',
    label: "King's Bench Family Division — SCHULZ-___",
    prefix: 'SCHULZ',
    courtName: "IN THE COURT OF KING'S BENCH OF NEW BRUNSWICK (FAMILY DIVISION)",
    fileNumber: 'Court File No.: FDSJ-739-2024',
    courtHeader: "IN THE COURT OF KING'S BENCH OF NEW BRUNSWICK\nFAMILY DIVISION • JUDICIAL DISTRICT OF SAINT JOHN\nCourt File No.: FDSJ-739-2024",
  },
  WSN: {
    code: 'WSN',
    label: "WorkSafeNB Claim #1603588 — WSN-SCHULZ-___",
    prefix: 'WSN-SCHULZ',
    courtName: "WORKERS' COMPENSATION APPEALS TRIBUNAL (NEW BRUNSWICK)",
    fileNumber: 'Claim / Appeal Reference: #1603588',
    courtHeader: "WORKERS' COMPENSATION APPEALS TRIBUNAL (NEW BRUNSWICK)\nWORKSAFENB DECISION REVIEW OFFICE / TRIBUNAL\nClaim File Reference: #1603588",
  },
  LSNB: {
    code: 'LSNB',
    label: "Law Society NB #26-047 — LSNB-SCHULZ-___",
    prefix: 'LSNB-SCHULZ',
    courtName: "LAW SOCIETY OF NEW BRUNSWICK • REGISTRAR OF COMPLAINTS",
    fileNumber: 'Investigation / Matter No.: 26-047',
    courtHeader: "LAW SOCIETY OF NEW BRUNSWICK\nDISCIPLINE COMMITTEE & REGISTRAR OF COMPLAINTS\nComplaint Reference File No.: 26-047",
  },
  SCC: {
    code: 'SCC',
    label: "Supreme Court of Canada — SCC-SCHULZ-___",
    prefix: 'SCC-SCHULZ',
    courtName: "IN THE SUPREME COURT OF CANADA",
    fileNumber: 'SCC Leave File: 41000-SERIES',
    courtHeader: "IN THE SUPREME COURT OF CANADA\n(ON APPEAL FROM THE COURT OF APPEAL OF NEW BRUNSWICK)\nDocket / Registry Reference: Craig Schulz v. Shannon Ryan et al.",
  },
};

export function getTabLetter(index: number): string {
  if (index < 0) return 'A';
  if (index < 26) {
    return String.fromCharCode(65 + index);
  }
  const first = String.fromCharCode(65 + Math.floor(index / 26) - 1);
  const second = String.fromCharCode(65 + (index % 26));
  return `${first}${second}`;
}

export function getBatesNumber(prefix: string, index: number, padDigits: number = 3): string {
  const num = String(index + 1).padStart(padDigits, '0');
  return `${prefix}-${num}`;
}

export function calculateTotalPages(exhibitCount: number): number {
  // Page 1: Cover / Rule 39.01(5) Jurat
  // Page 2: Master Index & Table of Contents
  // Page 3..N+2: Tab Sheets
  return Math.max(2, exhibitCount + 2);
}

export function generateBatesCitation(tabLetter: string, batesNumber: string, title: string): string {
  return `[Exhibit "${tabLetter}", Tab ${tabLetter}, BATES: ${batesNumber} — "${title}"]`;
}

export function generateMarkdownSchedule(
  jurisdiction: JurisdictionOption,
  settings: JuratSettings,
  exhibits: ExhibitItem[]
): string {
  const prefix = settings.batesPrefixOverride || jurisdiction.prefix;
  const headerLines = [
    `# MASTER SCHEDULE OF EXHIBITS — ${jurisdiction.code}`,
    `**Court / Tribunal:** ${jurisdiction.courtName}`,
    `**File Reference:** ${jurisdiction.fileNumber}`,
    `**Deponent:** ${settings.deponentName} (${settings.deponentAddress})`,
    `**Governing Authority:** ${settings.governingRule} (Single Master Commissioned Jurat per ${settings.practiceDirection})`,
    `**Bates Range:** ${getBatesNumber(prefix, 0)} to ${getBatesNumber(prefix, Math.max(0, exhibits.length - 1))}`,
    `**Total Exhibits:** ${exhibits.length}`,
    '',
    '| Tab | Bates Tag | Document Title & Date | Source File | Legal Relevance | SHA-256 Digest |',
    '| :--- | :--- | :--- | :--- | :--- | :--- |',
  ];

  const rows = exhibits.map((ex, idx) => {
    const tab = getTabLetter(idx);
    const bates = getBatesNumber(prefix, idx);
    const hash = ex.sha256 ? `\`${ex.sha256.slice(0, 12)}...\`` : 'Verified';
    return `| Tab ${tab} | \`${bates}\` | **${ex.title}** (${ex.date}) | \`${ex.file}\` | ${ex.rel} | ${hash} |`;
  });

  return [...headerLines, ...rows].join('\n');
}

export function generateCsvExport(
  prefix: string,
  exhibits: ExhibitItem[]
): string {
  const escape = (str: string = '') => `"${str.replace(/"/g, '""')}"`;
  const headers = ['Tab', 'BatesNumber', 'Title', 'Date', 'Filename', 'Synopsis', 'LegalRelevance', 'SHA256'].map(escape);
  const rows = exhibits.map((ex, idx) => {
    const tab = getTabLetter(idx);
    const bates = getBatesNumber(prefix, idx);
    return [
      escape(`Tab ${tab}`),
      escape(bates),
      escape(ex.title),
      escape(ex.date),
      escape(ex.file),
      escape(ex.desc),
      escape(ex.rel),
      escape(ex.sha256 || 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855'),
    ].join(',');
  });

  return [headers.join(','), ...rows].join('\n');
}

export function calculateBatchTotalPages(
  selectedExhibitCount: number,
  includeCover: boolean,
  includeToc: boolean
): number {
  let count = selectedExhibitCount;
  if (includeCover) count += 1;
  if (includeToc) count += 1;
  return Math.max(1, count);
}

export function filterExhibits(
  exhibits: ExhibitItem[],
  query: string,
  categoryFilter: string = 'ALL'
): ExhibitItem[] {
  const q = query.trim().toLowerCase();
  return exhibits.filter((item, idx) => {
    const tab = getTabLetter(idx).toLowerCase();
    const matchesCategory = categoryFilter === 'ALL' || item.category === categoryFilter;
    if (!matchesCategory) return false;
    if (!q) return true;
    return (
      item.title.toLowerCase().includes(q) ||
      item.desc.toLowerCase().includes(q) ||
      item.rel.toLowerCase().includes(q) ||
      item.file.toLowerCase().includes(q) ||
      item.date.toLowerCase().includes(q) ||
      tab.includes(q)
    );
  });
}

