import type { ValidationResult } from '../types/validation';

/**
 * Neutralizes spreadsheet formula-injection payloads (OWASP CSV Injection mitigation)
 * by prefixing cells beginning with =, +, -, @, tab, or carriage return with a single quote.
 */
export function sanitizeCsvCell(value: string | number | boolean | null | undefined): string {
  if (value === null || value === undefined) {
    return '';
  }

  const stringValue = String(value);
  const formulaPrefix = /^[=+\-@\t\r]/;
  const neutralized = formulaPrefix.test(stringValue) ? `'${stringValue}` : stringValue;

  if (/[",\r\n]/.test(neutralized)) {
    return `"${neutralized.replace(/"/g, '""')}"`;
  }

  return neutralized;
}

const CSV_HEADERS = [
  'Line',
  'Original Input',
  'Normalized Identifier',
  'Status',
  'Validation Level',
  'Registry Verified',
  'Duplicate',
  'Duplicate Of Line',
  'Entity Type',
  'Listing Status',
  'State Code',
  'State / Jurisdiction',
  'Incorporation Year',
  'Company Class Code',
  'Company Classification',
  'NIC Code',
  'NIC Division',
  'Registration Number',
  'Errors',
  'Warnings',
] as const;

function formatStatusLabel(row: ValidationResult): string {
  if (!row.isValid) return 'Invalid Format';
  if (row.validationLevel === 'valid_unrecognized_code') return 'Valid (Unrecognized Code)';
  return 'Valid Format';
}

function formatEntityLabel(row: ValidationResult): string {
  if (row.entityType === 'COMPANY') return 'Company';
  if (row.entityType === 'LLP') return 'LLP';
  return 'Unknown';
}

function formatNaOrValue(row: ValidationResult, value: string | number | null): string {
  if (value === null) {
    return row.entityType === 'LLP' ? 'N/A' : '';
  }
  return String(value);
}

export function buildCsvContent(rows: ValidationResult[]): string {
  const lines: string[] = [CSV_HEADERS.map((header) => sanitizeCsvCell(header)).join(',')];

  for (const row of rows) {
    const cells = [
      row.lineNumber,
      row.originalInput,
      row.normalizedInput,
      formatStatusLabel(row),
      row.validationLevel,
      'No (Format Only)',
      row.isDuplicate ? 'Yes' : 'No',
      row.duplicateOfLine ?? '',
      formatEntityLabel(row),
      formatNaOrValue(row, row.listingStatus),
      formatNaOrValue(row, row.stateCode),
      formatNaOrValue(row, row.state),
      formatNaOrValue(row, row.incorporationYear),
      formatNaOrValue(row, row.companyTypeCode),
      formatNaOrValue(row, row.companyType),
      formatNaOrValue(row, row.industryCode),
      formatNaOrValue(row, row.industryDivision),
      formatNaOrValue(row, row.registrationNumber),
      row.errors.map((e) => e.message).join(' | '),
      row.warnings.map((w) => w.message).join(' | '),
    ];

    lines.push(cells.map((cell) => sanitizeCsvCell(cell)).join(','));
  }

  // CRLF line endings per RFC 4180.
  return lines.join('\r\n');
}

export function buildPlainTextSummary(rows: ValidationResult[]): string {
  const headers = ['Line', 'Identifier', 'Status', 'Type', 'Listing', 'State', 'Year', 'Class', 'NIC', 'Reg No', 'Notes'];
  const lines = [headers.join('\t')];

  for (const row of rows) {
    const notes =
      row.errors.length > 0
        ? row.errors.map((e) => e.message).join('; ')
        : row.warnings.length > 0
          ? row.warnings.map((w) => w.message).join('; ')
          : '';

    const values = [
      String(row.lineNumber),
      row.normalizedInput,
      formatStatusLabel(row),
      formatEntityLabel(row),
      formatNaOrValue(row, row.listingStatus),
      formatNaOrValue(row, row.state ?? row.stateCode),
      formatNaOrValue(row, row.incorporationYear),
      formatNaOrValue(row, row.companyTypeCode),
      formatNaOrValue(row, row.industryCode),
      formatNaOrValue(row, row.registrationNumber),
      row.isDuplicate && row.duplicateOfLine ? `Duplicate of line ${row.duplicateOfLine}${notes ? `; ${notes}` : ''}` : notes,
    ];
    lines.push(values.join('\t'));
  }

  return lines.join('\n');
}

export function downloadCsvFile(rows: ValidationResult[], filename = 'cin-checker-results.csv'): void {
  const csv = buildCsvContent(rows);
  // Prepend UTF-8 BOM so Microsoft Excel renders non-ASCII characters cleanly.
  const blob = new Blob([`\uFEFF${csv}`], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => {
    URL.revokeObjectURL(url);
  }, 1000);
}

export function buildJsonContent(rows: ValidationResult[]): string {
  const payload = {
    registryVerified: false,
    notice: 'Format validation and segment decoding only — does not verify live MCA registry existence.',
    exportedAt: new Date().toISOString(),
    totalRows: rows.length,
    results: rows,
  };
  return JSON.stringify(payload, null, 2);
}

export function downloadJsonFile(rows: ValidationResult[], filename = 'cin-checker-results.json'): void {
  const json = buildJsonContent(rows);
  const blob = new Blob([json], { type: 'application/json;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => {
    URL.revokeObjectURL(url);
  }, 1000);
}
