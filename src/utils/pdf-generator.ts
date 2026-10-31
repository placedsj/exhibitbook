import jsPDF from 'jspdf';
import html2canvas from 'html2canvas-pro';

export async function generateDirectPdfBlob(
  sheets: HTMLElement[],
  onProgress?: (current: number, total: number) => void
): Promise<Blob> {
  if (sheets.length === 0) {
    throw new Error('No court sheets available to generate PDF.');
  }

  // Letter size in points: 8.5 x 11 inches = 612 x 792 pt
  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'pt',
    format: 'letter',
  });

  for (let i = 0; i < sheets.length; i++) {
    const sheet = sheets[i];
    if (onProgress) {
      onProgress(i + 1, sheets.length);
    }

    // Hide any elements with .no-print during canvas capture
    const noPrintElements = sheet.querySelectorAll('.no-print');
    noPrintElements.forEach((el) => ((el as HTMLElement).style.display = 'none'));

    const canvas = await html2canvas(sheet, {
      scale: 2, // High resolution (300 dpi equivalent)
      useCORS: true,
      logging: false,
      backgroundColor: '#ffffff',
      windowWidth: 816, // 8.5in at 96dpi
    });

    // Restore no-print visibility
    noPrintElements.forEach((el) => ((el as HTMLElement).style.display = ''));

    const imgData = canvas.toDataURL('image/jpeg', 0.95);

    if (i > 0) {
      pdf.addPage('letter', 'portrait');
    }

    // Letter dimensions in pt
    const pdfWidth = 612;
    const pdfHeight = 792;
    pdf.addImage(imgData, 'JPEG', 0, 0, pdfWidth, pdfHeight);
  }

  return pdf.output('blob');
}

export async function generateDirectPdf(
  sheets: HTMLElement[],
  filename: string,
  onProgress?: (current: number, total: number) => void
): Promise<Blob> {
  const pdfBlob = await generateDirectPdfBlob(sheets, onProgress);
  const blobUrl = URL.createObjectURL(pdfBlob);
  const downloadLink = document.createElement('a');
  downloadLink.href = blobUrl;
  downloadLink.download = filename;
  document.body.appendChild(downloadLink);
  downloadLink.click();
  setTimeout(() => {
    document.body.removeChild(downloadLink);
    URL.revokeObjectURL(blobUrl);
  }, 1000);
  return pdfBlob;
}

export function exportStandalonePrintableHtml(
  title: string,
  elements: HTMLElement[],
  filename: string
): void {
  const contentHtml = elements.map((el) => el.outerHTML).join('\n<div style="page-break-after: always; break-after: page;"></div>\n');

  const fullHtml = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${title}</title>
<style>
  @page {
    size: letter portrait;
    margin: 0;
  }
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body {
    background: #f1f5f9;
    font-family: Georgia, "Times New Roman", serif;
    color: #000;
  }
  .court-sheet {
    background: #fff;
    width: 8.5in;
    min-height: 11in;
    margin: 20px auto;
    padding-top: 2.54cm;
    padding-bottom: 2.54cm;
    padding-left: 4.0cm;
    padding-right: 4.0cm;
    box-shadow: 0 4px 6px rgba(0,0,0,0.1);
    box-sizing: border-box;
    position: relative;
    font-size: 12pt;
    line-height: 1.5;
  }
  .no-print { display: none !important; }
  @media print {
    body { background: #fff; }
    .court-sheet {
      box-shadow: none !important;
      margin: 0 !important;
      width: 8.5in !important;
      min-height: 11in !important;
      page-break-after: always !important;
      break-after: page !important;
      page-break-inside: avoid !important;
    }
  }
</style>
</head>
<body>
  <div style="background:#0f172a; color:#fff; padding:12px; text-align:center; font-family:sans-serif;" class="no-print">
    <strong>${title}</strong> — Printable Court Bundle &bull; 
    <button onclick="window.print()" style="background:#2563eb; color:#fff; border:none; padding:6px 14px; border-radius:4px; font-weight:bold; cursor:pointer; margin-left:10px;">
      🖨️ Click Here to Print or Save PDF
    </button>
  </div>
  ${contentHtml}
  <script>
    window.onload = function() {
      // Auto trigger print after 500ms
      setTimeout(function() { window.print(); }, 500);
    };
  </script>
</body>
</html>`;

  const blob = new Blob([fullHtml], { type: 'text/html;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
