/**
 * Extracts CIN/LLPIN candidate lines from an uploaded .txt or .csv file locally
 * in the browser with zero external dependencies.
 *
 * For CSV files:
 * - Parses RFC-4180 quoted fields cleanly.
 * - Detects a header column named CIN, LLPIN, Identifier, Corporate Identity Number,
 *   or similar; falls back to the first column when no recognized header exists.
 * - Skips the header row when a header match is found.
 */

const HEADER_MATCH = /\b(cin|llpin|fllpin|identifier|corporate\s*identity|id\s*number)\b/i;

function splitCsvRow(line: string): string[] {
  const fields: string[] = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i];

    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i += 1;
      } else {
        inQuotes = !inQuotes;
      }
      continue;
    }

    if (ch === ',' && !inQuotes) {
      fields.push(current.trim());
      current = '';
      continue;
    }

    current += ch;
  }

  fields.push(current.trim());
  return fields;
}

export interface ExtractedFileResult {
  text: string;
  extractedCount: number;
  columnUsed: string | null;
  skippedHeader: boolean;
}

export function extractIdentifiersFromFile(
  content: string,
  filename: string,
): ExtractedFileResult {
  const cleaned = content.replace(/^\uFEFF/, '');
  const isCsv = /\.csv$/i.test(filename);
  const rawLines = cleaned.split(/\r\n|\r|\n/);

  if (!isCsv) {
    const kept = rawLines.map((line) => line.trim()).filter(Boolean);
    return {
      text: kept.join('\n'),
      extractedCount: kept.length,
      columnUsed: null,
      skippedHeader: false,
    };
  }

  const nonEmptyLines = rawLines.filter((line) => line.trim().length > 0);
  if (nonEmptyLines.length === 0) {
    return { text: '', extractedCount: 0, columnUsed: null, skippedHeader: false };
  }

  const firstRowFields = splitCsvRow(nonEmptyLines[0]);
  const matchedColIndex = firstRowFields.findIndex((field) => HEADER_MATCH.test(field));
  const hasHeader = matchedColIndex >= 0;
  const colIndex = hasHeader ? matchedColIndex : 0;
  const columnUsed = hasHeader ? firstRowFields[colIndex] : firstRowFields.length > 1 ? 'Column 1' : null;

  const dataRows = hasHeader ? nonEmptyLines.slice(1) : nonEmptyLines;
  const identifiers: string[] = [];

  for (const row of dataRows) {
    const cols = splitCsvRow(row);
    const cell = (cols[colIndex] ?? '').trim();
    if (cell.length > 0) {
      identifiers.push(cell);
    }
  }

  return {
    text: identifiers.join('\n'),
    extractedCount: identifiers.length,
    columnUsed,
    skippedHeader: hasHeader,
  };
}
