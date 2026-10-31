export type JurisdictionCode = 'NBCA' | 'KB' | 'WSN' | 'LSNB' | 'SCC';

export interface JurisdictionOption {
  code: JurisdictionCode;
  label: string;
  prefix: string;
  courtHeader: string;
  fileNumber: string;
  courtName: string;
}

export interface ExhibitItem {
  id: string;
  title: string;
  date: string;
  desc: string;
  file: string;
  rel: string;
  sha256?: string;
  category?: 'Medical' | 'Administrative' | 'Procedural' | 'Evidence' | 'Correspondence' | 'Affidavit';
  pageCount?: number;
  confidential?: boolean;
}

export interface JuratSettings {
  deponentName: string;
  deponentAddress: string;
  commissionerTitle: string;
  swearingDay: string;
  swearingMonth: string;
  swearingYear: string;
  appealFileNo: string;
  courtFileNo: string;
  governingRule: string;
  practiceDirection: string;
  batesPrefixOverride?: string;
  includeSha256InStamp: boolean;
  notes?: string;
}
