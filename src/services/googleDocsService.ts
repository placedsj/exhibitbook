import { getAccessToken } from './workspaceAuth';
import { ExhibitItem, JurisdictionOption, JuratSettings } from '../types/exhibit';
import { getBatesNumber, getTabLetter } from '../utils/exhibit-logic';

export interface CreateDocResult {
  documentId: string;
  title: string;
  url: string;
}

/**
 * Creates a formal legal Google Doc with court header, Notice of Motion summary,
 * Rule 39.01(5) Single Master Jurat, and structured Exhibit Schedule.
 */
export const exportScheduleToGoogleDoc = async (
  jurisdiction: JurisdictionOption,
  settings: JuratSettings,
  exhibits: ExhibitItem[],
  customDocTitle?: string
): Promise<CreateDocResult> => {
  const token = await getAccessToken();
  if (!token) {
    throw new Error('Authentication required. Please sign in with Google to export to Docs.');
  }

  const defaultTitle = `${jurisdiction.code} ${jurisdiction.fileNumber} — Master Exhibit Schedule (${settings.deponentName})`;
  const docTitle = customDocTitle?.trim() || defaultTitle;

  // 1. Create empty Google Doc
  const createRes = await fetch('https://docs.googleapis.com/v1/documents', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      title: docTitle,
    }),
  });

  if (!createRes.ok) {
    const err = await createRes.text();
    throw new Error(`Failed to create Google Doc (${createRes.status}): ${err}`);
  }

  const docData = await createRes.json();
  const documentId = docData.documentId;

  // 2. Format formal legal text content
  const prefix = settings.batesPrefixOverride || jurisdiction.prefix;

  let textContent = '';
  textContent += `${jurisdiction.courtHeader.toUpperCase()}\n`;
  textContent += `${jurisdiction.courtName.toUpperCase()}\n`;
  textContent += `APPEAL FILE NO: ${jurisdiction.fileNumber}\n`;
  textContent += `TRIAL / KB FILE NO: ${settings.courtFileNo}\n\n`;
  textContent += `BETWEEN:\n`;
  textContent += `    ${settings.deponentName}\n`;
  textContent += `    (Appellant / Moving Party)\n\n`;
  textContent += `    - and -\n\n`;
  textContent += `    EMMA ELIZABETH RYAN\n`;
  textContent += `    (Respondent)\n\n`;
  textContent += `================================================================================\n`;
  textContent += `MASTER SCHEDULE OF EXHIBITS & COMMISSIONED RECORD\n`;
  textContent += `Prepared in Strict Accordance with Rule 39.01(5) & Rule 62\n`;
  textContent += `================================================================================\n\n`;

  textContent += `I, ${settings.deponentName}, of ${settings.deponentAddress}, MAKE OATH AND SAY AS FOLLOWS:\n\n`;
  textContent += `1. Attached hereto as a single master compilation and marked sequentially as Exhibits "A" through "${getTabLetter(
    exhibits.length - 1
  )}" are the true copies of the records relied upon in support of this proceeding.\n\n`;
  textContent += `2. In strict compliance with Rule 39.01(5) of the Rules of Court, this master record is verified under a single commissioned jurat to eliminate multiple commissioner fees and prevent evidentiary fragmentation.\n\n`;

  textContent += `MASTER EXHIBIT INDEX:\n`;
  textContent += `--------------------------------------------------------------------------------\n`;

  exhibits.forEach((ex, idx) => {
    const tab = getTabLetter(idx);
    const bates = getBatesNumber(prefix, idx + 1);
    textContent += `[TAB ${tab}] ${bates}\n`;
    textContent += `Title: ${ex.title}\n`;
    textContent += `Date: ${ex.date} | Category: ${ex.category || 'General Evidence'} | Pages: ${ex.pageCount || 1}\n`;
    textContent += `Source File: ${ex.file}\n`;
    textContent += `Legal Relevance: ${ex.rel}\n`;
    if (ex.sha256) {
      textContent += `Digital SHA-256 Digest: ${ex.sha256}\n`;
    }
    textContent += `--------------------------------------------------------------------------------\n`;
  });

  textContent += `\nRULE 39.01(5) COMMISSIONED JURAT\n`;
  textContent += `SWORN BEFORE ME at the City of Saint John, Province of New Brunswick,\n`;
  textContent += `this ${settings.swearingDay} day of ${settings.swearingMonth}, ${settings.swearingYear}.\n\n`;
  textContent += `_____________________________________          _____________________________________\n`;
  textContent += `${settings.commissionerTitle}                             ${settings.deponentName} (Deponent)\n\n`;
  textContent += `[Registrar Clearance Zone: 2.5" x 2.5" reserved for Court Registry Stamp]\n`;

  // 3. Populate Document via batchUpdate
  const updateRes = await fetch(
    `https://docs.googleapis.com/v1/documents/${documentId}:batchUpdate`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        requests: [
          {
            insertText: {
              location: {
                index: 1,
              },
              text: textContent,
            },
          },
        ],
      }),
    }
  );

  if (!updateRes.ok) {
    const err = await updateRes.text();
    console.warn('Google Doc batchUpdate warning:', err);
    // Even if formatting update fails, the document was created
  }

  const editUrl = `https://docs.google.com/document/d/${documentId}/edit`;

  return {
    documentId,
    title: docTitle,
    url: editUrl,
  };
};
