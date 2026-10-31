export type JurisdictionCode = 'NBCA' | 'KB' | 'WSN' | 'LSNB' | 'AGENCIES' | 'SCC';

export type ExhibitSetMode = 'fresh50' | 'gnb1000';

export interface JurisdictionOption {
  code: JurisdictionCode;
  label: string;
  prefix: string;
  courtHeader: string;
  fileNumber: string;
  courtName: string;
  division?: string;
  formRule?: string;
  notice?: string;
}

export interface ExhibitItem {
  id: string;
  title: string;
  date: string;
  desc: string;
  file: string;
  rel: string;
  sha256?: string;
  category?: 'Medical' | 'Administrative' | 'Procedural' | 'Evidence' | 'Correspondence' | 'Affidavit' | 'General';
  pageCount?: number;
  confidential?: boolean;
  sec?: string;
  pages?: string;
  office?: string;
  range?: string;
  num?: number;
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
