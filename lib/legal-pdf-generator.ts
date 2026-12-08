import { jsPDF } from 'jspdf';
import {
  LEGAL_CONTACT_EMAIL,
  LEGAL_DEVELOPMENT_TEAM,
  LEGAL_DOCUMENTS,
  LEGAL_DOCS_VERSION,
  LEGAL_EFFECTIVE_DATE,
  LEGAL_INSTITUTION,
  LEGAL_JURISDICTION,
  type LegalDocId,
  type LegalTable,
} from './legal-documents';
import type { GeneratedPdfDocument } from './pdf-report-generator';

const PAGE_W = 210;
const PAGE_H = 297;
const MARGIN_X = 15;
const CONTENT_W = PAGE_W - MARGIN_X * 2;
const TOP_MARGIN = 16;
const FOOTER_Y = PAGE_H - 10;
const MAX_Y = PAGE_H - 20;

interface CachedLegalPdf {
  bytes: Uint8Array;
  blobUrl: string;
  filename: string;
  title: string;
}

const legalPdfCache = new Map<LegalDocId, CachedLegalPdf>();

function safePdfText(text: string | number | null | undefined): string {
  return String(text ?? '')
    .replace(/★/g, '*')
    .replace(/•/g, '-')
    .replace(/·/g, '|')
    .replace(/[“”]/g, '"')
    .replace(/[‘’]/g, "'")
    .replace(/[—–]/g, '-')
    .replace(/…/g, '...')
    .trim();
}

function ensureSpace(doc: jsPDF, currentY: number, neededHeight: number): number {
  if (currentY + neededHeight > MAX_Y) {
    doc.addPage();
    return TOP_MARGIN;
  }
  return currentY;
}

function drawHeroHeader(
  doc: jsPDF,
  options: {
    code: string;
    title: string;
    subtitle: string;
    accentRgb: [number, number, number];
  },
): number {
  const y = 12;
  const subtitleLines = doc.splitTextToSize(safePdfText(options.subtitle), CONTENT_W - 14);
  const titleLines = doc.splitTextToSize(safePdfText(options.title), CONTENT_W - 14);
  const bannerH = 22 + titleLines.length * 6.2 + subtitleLines.length * 4.4;

  doc.setFillColor(11, 18, 33);
  doc.roundedRect(MARGIN_X, y, CONTENT_W, bannerH, 4, 4, 'F');

  doc.setFillColor(...options.accentRgb);
  doc.roundedRect(MARGIN_X, y + bannerH - 2.4, CONTENT_W, 2.4, 1, 1, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.setTextColor(186, 230, 253);
  doc.text(
    safePdfText(`${options.code} | UPTA | VENEZUELA | v${LEGAL_DOCS_VERSION}`).toUpperCase(),
    MARGIN_X + 6,
    y + 7.5,
  );

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14.5);
  doc.setTextColor(255, 255, 255);
  let cursorY = y + 14.5;
  titleLines.forEach((line: string) => {
    doc.text(line, MARGIN_X + 6, cursorY);
    cursorY += 6.2;
  });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.8);
  doc.setTextColor(203, 213, 225);
  subtitleLines.forEach((line: string) => {
    doc.text(line, MARGIN_X + 6, cursorY);
    cursorY += 4.4;
  });

  return y + bannerH + 6;
}

function drawMetadataGrid(doc: jsPDF, startY: number): number {
  const gap = 3.5;
  const colW = (CONTENT_W - gap) / 2;
  const boxH = 14.5;
  const items = [
    { label: 'Plataforma / Institución', value: 'Universo del Conocimiento - UPTA' },
    { label: 'Vigencia y Versión', value: `${LEGAL_EFFECTIVE_DATE} (Versión ${LEGAL_DOCS_VERSION})` },
    { label: 'Marco Legal Aplicable', value: `${LEGAL_JURISDICTION} (LOPNNA)` },
    { label: 'Correo de Contacto', value: LEGAL_CONTACT_EMAIL },
  ];

  let y = startY;
  for (let row = 0; row < 2; row++) {
    y = ensureSpace(doc, y, boxH + 3);
    for (let col = 0; col < 2; col++) {
      const item = items[row * 2 + col];
      const x = MARGIN_X + col * (colW + gap);
      doc.setFillColor(248, 250, 252);
      doc.setDrawColor(203, 213, 225);
      doc.setLineWidth(0.3);
      doc.roundedRect(x, y, colW, boxH, 2.2, 2.2, 'FD');

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(7);
      doc.setTextColor(100, 116, 139);
      doc.text(safePdfText(item.label).toUpperCase(), x + 3.5, y + 5.2);

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8.6);
      doc.setTextColor(15, 23, 42);
      const valLines = doc.splitTextToSize(safePdfText(item.value), colW - 7);
      doc.text(valLines[0] || '', x + 3.5, y + 10.8);
    }
    y += boxH + 3;
  }

  return y + 2;
}

function drawSummaryBox(
  doc: jsPDF,
  startY: number,
  summary: string,
  accentRgb: [number, number, number],
): number {
  const padX = 5;
  const padY = 4.5;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.2);
  const lines = doc.splitTextToSize(safePdfText(summary), CONTENT_W - padX * 2);
  const boxH = 8.5 + lines.length * 4.5 + padY * 2;
  const y = ensureSpace(doc, startY, boxH + 4);

  doc.setFillColor(241, 245, 249);
  doc.setDrawColor(203, 213, 225);
  doc.setLineWidth(0.35);
  doc.roundedRect(MARGIN_X, y, CONTENT_W, boxH, 2.8, 2.8, 'FD');

  doc.setFillColor(...accentRgb);
  doc.rect(MARGIN_X, y + 2, 1.8, boxH - 4, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(...accentRgb);
  doc.text('RESUMEN EJECUTIVO', MARGIN_X + padX + 1, y + padY + 3.2);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.2);
  doc.setTextColor(30, 41, 59);
  doc.text(lines, MARGIN_X + padX + 1, y + padY + 8.6);

  return y + boxH + 6;
}

function drawSectionHeading(
  doc: jsPDF,
  startY: number,
  heading: string,
  accentRgb: [number, number, number],
): number {
  const y = ensureSpace(doc, startY, 16);
  doc.setFillColor(...accentRgb);
  doc.rect(MARGIN_X, y, 2.2, 5.4, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10.5);
  doc.setTextColor(15, 23, 42);
  const headingLines = doc.splitTextToSize(safePdfText(heading), CONTENT_W - 6);
  doc.text(headingLines, MARGIN_X + 5, y + 4.1);

  return y + headingLines.length * 5 + 3.5;
}

function drawParagraph(doc: jsPDF, startY: number, text: string): number {
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.3);
  doc.setTextColor(51, 65, 85);
  const lines: string[] = doc.splitTextToSize(safePdfText(text), CONTENT_W);
  let y = startY;
  const lineH = 4.6;

  for (const line of lines) {
    y = ensureSpace(doc, y, lineH + 1);
    doc.text(line, MARGIN_X, y);
    y += lineH;
  }

  return y + 2.4;
}

function drawBullets(
  doc: jsPDF,
  startY: number,
  bullets: string[],
  accentRgb: [number, number, number],
): number {
  let y = startY;
  const lineH = 4.5;

  for (const bullet of bullets) {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.1);
    const lines: string[] = doc.splitTextToSize(safePdfText(bullet), CONTENT_W - 8);
    y = ensureSpace(doc, y, lines.length * lineH + 2.5);

    doc.setFillColor(...accentRgb);
    doc.circle(MARGIN_X + 2.5, y - 1.2, 0.9, 'F');

    doc.setTextColor(51, 65, 85);
    doc.text(lines, MARGIN_X + 6, y);
    y += lines.length * lineH + 1.8;
  }

  return y + 2;
}

function drawTable(
  doc: jsPDF,
  startY: number,
  table: LegalTable,
  accentRgb: [number, number, number],
): number {
  const numCols = Math.max(1, table.headers.length);
  const colW = CONTENT_W / numCols;
  const padX = 2.6;
  const padY = 2.6;
  const lineH = 4.1;

  const drawHeaderRow = (yPos: number): number => {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.8);
    const headerWrapped = table.headers.map((h) =>
      doc.splitTextToSize(safePdfText(h).toUpperCase(), colW - padX * 2),
    );
    const maxLines = Math.max(...headerWrapped.map((l) => l.length), 1);
    const rowH = maxLines * lineH + padY * 2;

    const checkedY = ensureSpace(doc, yPos, rowH + 8);
    doc.setFillColor(...accentRgb);
    doc.rect(MARGIN_X, checkedY, CONTENT_W, rowH, 'F');
    doc.setTextColor(255, 255, 255);

    headerWrapped.forEach((lines, idx) => {
      doc.text(lines, MARGIN_X + idx * colW + padX, checkedY + padY + 3.1);
    });

    return checkedY + rowH;
  };

  let y = drawHeaderRow(startY);

  table.rows.forEach((row, rowIdx) => {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.2);
    const cellWrapped = row.map((cell) =>
      doc.splitTextToSize(safePdfText(cell), colW - padX * 2),
    );
    const maxLines = Math.max(...cellWrapped.map((l) => l.length), 1);
    const rowH = maxLines * lineH + padY * 2;

    if (y + rowH > MAX_Y) {
      doc.addPage();
      y = drawHeaderRow(TOP_MARGIN);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.2);
    }

    if (rowIdx % 2 === 0) {
      doc.setFillColor(248, 250, 252);
    } else {
      doc.setFillColor(255, 255, 255);
    }
    doc.setDrawColor(203, 213, 225);
    doc.setLineWidth(0.25);
    doc.rect(MARGIN_X, y, CONTENT_W, rowH, 'FD');

    for (let c = 1; c < numCols; c++) {
      doc.line(MARGIN_X + c * colW, y, MARGIN_X + c * colW, y + rowH);
    }

    cellWrapped.forEach((lines, cIdx) => {
      if (cIdx === 0) {
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(15, 23, 42);
      } else {
        doc.setFont('helvetica', 'normal');
        doc.setTextColor(51, 65, 85);
      }
      doc.text(lines, MARGIN_X + cIdx * colW + padX, y + padY + 3.1);
    });

    y += rowH;
  });

  return y + 5;
}

function drawCreditsFooterBox(doc: jsPDF, startY: number): number {
  const linesCount = LEGAL_DEVELOPMENT_TEAM.length + 3;
  const boxH = 12 + linesCount * 4.8;
  const y = ensureSpace(doc, startY, boxH + 4);

  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(148, 163, 184);
  doc.setLineWidth(0.35);
  doc.roundedRect(MARGIN_X, y, CONTENT_W, boxH, 3, 3, 'FD');

  let textY = y + 6.5;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.6);
  doc.setTextColor(15, 23, 42);
  doc.text(
    safePdfText('EQUIPO DE DESARROLLO Y DISEÑO · CONTACTO OFICIAL'),
    MARGIN_X + 5,
    textY,
  );
  textY += 5.5;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(51, 65, 85);
  doc.text(safePdfText(LEGAL_INSTITUTION), MARGIN_X + 5, textY);
  textY += 5;

  LEGAL_DEVELOPMENT_TEAM.forEach((member) => {
    doc.text(
      safePdfText(`- ${member.name} (${member.email}) - ${member.role}`),
      MARGIN_X + 5,
      textY,
    );
    textY += 4.7;
  });

  doc.setFont('helvetica', 'bold');
  doc.setTextColor(2, 132, 199);
  doc.text(
    safePdfText(`Contacto principal para consultas legales o eliminación de datos: ${LEGAL_CONTACT_EMAIL}`),
    MARGIN_X + 5,
    textY + 1,
  );

  return y + boxH + 4;
}

function addPageFooters(doc: jsPDF, docTitle: string) {
  const totalPages = doc.getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    doc.setDrawColor(226, 232, 240);
    doc.setLineWidth(0.3);
    doc.line(MARGIN_X, FOOTER_Y - 4, PAGE_W - MARGIN_X, FOOTER_Y - 4);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.8);
    doc.setTextColor(100, 116, 139);
    doc.text(
      safePdfText(`Universo del Conocimiento | UPTA | ${docTitle}`),
      MARGIN_X,
      FOOTER_Y,
    );
    doc.text(safePdfText(`Página ${i} de ${totalPages}`), PAGE_W - MARGIN_X, FOOTER_Y, {
      align: 'right',
    });
  }
}

export function generateLegalPdfDocument(docId: LegalDocId): GeneratedPdfDocument {
  const existing = legalPdfCache.get(docId);
  if (existing) {
    return {
      // Copia fresca de los bytes para evitar ArrayBuffer transferido/desconectado en PDFSlick/pdf.js
      pdfBuffer: existing.bytes.slice(0).buffer,
      blobUrl: existing.blobUrl,
      filename: existing.filename,
      title: existing.title,
    };
  }

  const def = LEGAL_DOCUMENTS[docId];
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });

  let y = drawHeroHeader(doc, {
    code: def.code,
    title: def.title,
    subtitle: def.subtitle,
    accentRgb: def.accentRgb,
  });

  y = drawMetadataGrid(doc, y);
  y = drawSummaryBox(doc, y, def.summary, def.accentRgb);

  for (const section of def.sections) {
    y = drawSectionHeading(doc, y, section.heading, def.accentRgb);
    for (const p of section.paragraphs) {
      y = drawParagraph(doc, y, p);
    }
    if (section.bullets && section.bullets.length > 0) {
      y = drawBullets(doc, y, section.bullets, def.accentRgb);
    }
    if (section.table) {
      y = drawTable(doc, y, section.table, def.accentRgb);
    }
    y += 1.5;
  }

  drawCreditsFooterBox(doc, y + 1);
  addPageFooters(doc, def.shortLabel);

  const rawBuffer = doc.output('arraybuffer');
  const bytes = new Uint8Array(rawBuffer);
  const blob = new Blob([bytes], { type: 'application/pdf' });
  const blobUrl = URL.createObjectURL(blob);

  legalPdfCache.set(docId, {
    bytes,
    blobUrl,
    filename: def.filename,
    title: def.title,
  });

  return {
    pdfBuffer: bytes.slice(0).buffer,
    blobUrl,
    filename: def.filename,
    title: def.title,
  };
}
