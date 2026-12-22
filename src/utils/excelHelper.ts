// ==========================================================================
// APAG-SIS-Unified | Excel Helper & Compatibility Facade (exceljs)
// Replaces vulnerable xlsx@0.18.5 with safe, browser-native exceljs
// ==========================================================================

import ExcelJS from 'exceljs';

export interface SheetSpec {
  name: string;
  rows: Record<string, unknown>[] | unknown[][];
}

function sanitizeSheetName(name: string): string {
  const clean = String(name || 'Sheet1').replace(/[\\/?*[\]:]/g, '_').trim();
  return clean.slice(0, 31) || 'Sheet1';
}

export async function exportSheetsToXlsx(sheets: SheetSpec[], fileName: string): Promise<void> {
  const wb = new ExcelJS.Workbook();
  for (const sheet of sheets) {
    const ws = wb.addWorksheet(sanitizeSheetName(sheet.name));
    const rows = sheet.rows || [];
    if (rows.length === 0) continue;

    if (Array.isArray(rows[0])) {
      (rows as unknown[][]).forEach((r) => ws.addRow(r));
    } else {
      const objRows = rows as Record<string, unknown>[];
      const headers = Array.from(
        objRows.reduce((set, row) => {
          Object.keys(row || {}).forEach((k) => set.add(k));
          return set;
        }, new Set<string>())
      );
      ws.addRow(headers);
      objRows.forEach((row) => {
        ws.addRow(headers.map((h) => row?.[h] ?? ''));
      });
    }
  }

  const buffer = await wb.xlsx.writeBuffer();
  const blob = new Blob([buffer], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName.endsWith('.xlsx') ? fileName : `${fileName}.xlsx`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.setTimeout(() => URL.revokeObjectURL(url), 3000);
}

export async function parseXlsxFileToRows(file: File): Promise<Record<string, string>[]> {
  const buffer = await file.arrayBuffer();
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.load(buffer);
  const ws = wb.worksheets[0];
  if (!ws) return [];

  const headers: string[] = [];
  const result: Record<string, string>[] = [];

  ws.eachRow((row, rowNumber) => {
    const values = (row.values as unknown[]) || [];
    if (rowNumber === 1) {
      for (let i = 1; i < values.length; i++) {
        headers[i] = String(values[i] ?? '').normalize('NFC').trim();
      }
      return;
    }
    const obj: Record<string, string> = {};
    let hasAny = false;
    for (let i = 1; i < headers.length; i++) {
      const key = headers[i];
      if (!key) continue;
      const rawVal = values[i];
      const strVal =
        rawVal && typeof rawVal === 'object' && 'text' in (rawVal as Record<string, unknown>)
          ? String((rawVal as { text?: unknown }).text ?? '')
          : String(rawVal ?? '');
      const clean = strVal.normalize('NFC').trim();
      if (clean) hasAny = true;
      obj[key] = clean;
    }
    if (hasAny) result.push(obj);
  });

  return result;
}

// Drop-in compatibility facade for existing APAG-SIS pages
interface CompatWorkbook {
  __sheets: SheetSpec[];
}

export const XLSX = {
  utils: {
    book_new(): CompatWorkbook {
      return { __sheets: [] };
    },
    json_to_sheet(rows: Record<string, unknown>[]): Record<string, unknown>[] {
      return rows;
    },
    aoa_to_sheet(rows: unknown[][]): unknown[][] {
      return rows;
    },
    book_append_sheet(wb: CompatWorkbook, ws: Record<string, unknown>[] | unknown[][], name: string): void {
      wb.__sheets.push({ name, rows: ws });
    },
  },
  writeFile(wb: CompatWorkbook, fileName: string): void {
    void exportSheetsToXlsx(wb.__sheets, fileName);
  },
};
