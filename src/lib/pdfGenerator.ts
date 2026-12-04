import { PDFDocument, StandardFonts, rgb, type PDFPage } from 'pdf-lib';

export interface ReclamacionPdfData {
  claimCode: string;
  createdAtIso: string;
  dueDateIso: string;
  status: string;
  providerName: string;
  providerRuc: string;
  providerAddress: string;
  consumerName: string;
  consumerDocType: string;
  consumerDocNumber?: string;
  consumerAddress?: string;
  consumerPhone?: string;
  consumerEmail?: string;
  isMinor?: boolean;
  guardianName?: string | null;
  guardianDocNumber?: string | null;
  guardianContact?: string | null;
  claimType: string;
  itemType: string;
  itemDescription: string;
  claimedAmount?: number;
  incidentDetail: string;
  consumerRequest: string;
  providerResponse?: string | null;
  respondedAtIso?: string | null;
}

const WINANSI_EXTRA = new Set<number>([
  0x20ac, 0x201a, 0x0192, 0x201e, 0x2026, 0x2020, 0x2021, 0x02c6, 0x2030, 0x0160, 0x2039, 0x0152,
  0x017d, 0x2018, 0x2019, 0x201c, 0x201d, 0x2022, 0x2013, 0x2014, 0x02dc, 0x2122, 0x0161, 0x203a,
  0x0153, 0x017e, 0x0178,
]);

/** Sanitiza texto para StandardFonts WinAnsi (evita fallos al pegar emojis/flechas/simbolos). */
export function toWinAnsiSafe(input: string): string {
  const normalized = input
    .replace(/[\r\n\t]+/g, ' ')
    .replace(/[\u200B-\u200D\uFEFF]/g, '')
    .replace(/→/g, '->')
    .replace(/←/g, '<-')
    .replace(/[✓✔]/g, '[OK]')
    .replace(/≤/g, '<=')
    .replace(/≥/g, '>=');

  let out = '';
  for (const ch of normalized) {
    const code = ch.codePointAt(0) ?? 32;
    if ((code >= 0x20 && code <= 0x7e) || (code >= 0xa0 && code <= 0xff) || WINANSI_EXTRA.has(code)) {
      out += ch;
    } else {
      out += ' ';
    }
  }
  return out.replace(/\s+/g, ' ').trim();
}

function wrapText(text: string, maxChars = 68): string[] {
  const safe = toWinAnsiSafe(text);
  if (!safe) return ['-'];
  const tokens = safe.split(/\s+/).filter(Boolean);
  const words: string[] = [];
  for (const tok of tokens) {
    if (tok.length <= maxChars) {
      words.push(tok);
    } else {
      for (let i = 0; i < tok.length; i += maxChars) {
        words.push(tok.slice(i, i + maxChars));
      }
    }
  }

  const lines: string[] = [];
  let current = '';
  for (const w of words) {
    if ((current + ' ' + w).trim().length > maxChars) {
      if (current) lines.push(current);
      current = w;
    } else {
      current = (current + ' ' + w).trim();
    }
  }
  if (current) lines.push(current);
  return lines.length > 0 ? lines : ['-'];
}

export async function generateReclamacionPdfBytes(data: ReclamacionPdfData): Promise<Uint8Array> {
  const pdf = await PDFDocument.create();
  const bold = await pdf.embedFont(StandardFonts.HelveticaBold);
  const regular = await pdf.embedFont(StandardFonts.Helvetica);

  const drawHeader = (p: PDFPage, isContinuation: boolean) => {
    p.drawRectangle({ x: 0, y: 760, width: 595.28, height: 82, color: rgb(0.02, 0.086, 0.22) });
    p.drawText('LIBRO DE RECLAMACIONES VIRTUAL • ANEXO I D.S. N.° 011-2011-PCM', {
      x: 40,
      y: 806,
      size: 9.5,
      font: bold,
      color: rgb(1, 0.78, 0),
    });
    p.drawText(
      toWinAnsiSafe(`HOJA DE RECLAMACIÓN N.° ${data.claimCode}${isContinuation ? ' (CONT.)' : ''}`),
      { x: 40, y: 780, size: 14, font: bold, color: rgb(1, 1, 1) },
    );
  };

  let page = pdf.addPage([595.28, 841.89]); // A4
  drawHeader(page, false);
  let y = 732;

  const ensureSpace = (minHeight = 20) => {
    if (y - minHeight < 68) {
      page = pdf.addPage([595.28, 841.89]);
      drawHeader(page, true);
      y = 732;
    }
  };

  const drawRow = (label: string, value: string, isBold = false) => {
    const lines = wrapText(value, 64);
    ensureSpace(18);
    page.drawText(`${toWinAnsiSafe(label)}:`, {
      x: 40,
      y,
      size: 9.2,
      font: bold,
      color: rgb(0.04, 0.24, 0.57),
    });
    for (let i = 0; i < lines.length; i++) {
      if (i > 0) ensureSpace(16);
      page.drawText(lines[i], {
        x: 175,
        y,
        size: 9.2,
        font: isBold ? bold : regular,
        color: rgb(0.05, 0.09, 0.16),
      });
      y -= 14.5;
    }
    y -= 4;
  };

  drawRow('Proveedor', `${data.providerName} (RUC: ${data.providerRuc})`);
  drawRow('Domicilio Legal', data.providerAddress);
  drawRow('Fecha Registro', data.createdAtIso.slice(0, 10));
  drawRow('Plazo Legal (15d)', data.dueDateIso, true);
  drawRow('Estado Actual', data.status, true);

  ensureSpace(24);
  y -= 6;
  page.drawLine({ start: { x: 40, y }, end: { x: 555, y }, thickness: 1, color: rgb(0.85, 0.88, 0.94) });
  y -= 18;

  drawRow(
    'Consumidor',
    `${data.consumerName} (${data.consumerDocType}${data.consumerDocNumber ? ` ${data.consumerDocNumber}` : ''})`,
  );
  if (data.consumerAddress) drawRow('Domicilio', data.consumerAddress);
  if (data.consumerPhone || data.consumerEmail) {
    drawRow('Contacto', `${data.consumerPhone || '-'} • ${data.consumerEmail || '-'}`);
  }
  if (data.isMinor && data.guardianName) {
    drawRow(
      'Padre/Apoderado',
      `${data.guardianName}${data.guardianDocNumber ? ` (Doc: ${data.guardianDocNumber})` : ''}${data.guardianContact ? ` • ${data.guardianContact}` : ''}`,
    );
  }
  drawRow(
    'Tipo / Bien',
    `${data.claimType.toUpperCase()} • ${data.itemType.toUpperCase()} (S/ ${Number(data.claimedAmount ?? 0).toFixed(2)})`,
  );
  drawRow('Descripción Bien', data.itemDescription);
  drawRow('Detalle Hechos', data.incidentDetail);
  drawRow('Pedido Concreto', data.consumerRequest);

  if (data.providerResponse) {
    ensureSpace(24);
    y -= 6;
    page.drawLine({ start: { x: 40, y }, end: { x: 555, y }, thickness: 1, color: rgb(0.85, 0.88, 0.94) });
    y -= 18;
    drawRow('Respuesta Oficial', data.providerResponse, true);
    if (data.respondedAtIso) {
      drawRow('Fecha Respuesta', data.respondedAtIso.slice(0, 10));
    }
  }

  for (const p of pdf.getPages()) {
    p.drawText(
      'Aviso INDECOPI (Art. 4-B D.S. 011-2011-PCM / Ley 31435): Formular reclamo no impide acudir a otras vías ni es requisito previo.',
      { x: 40, y: 36, size: 7.5, font: regular, color: rgb(0.35, 0.4, 0.48) },
    );
  }

  return pdf.save();
}

export function triggerPdfDownload(bytes: Uint8Array, filename: string): void {
  const copy = new Uint8Array(bytes.byteLength);
  copy.set(bytes);
  const blob = new Blob([copy.buffer], { type: 'application/pdf' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
