import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { COMPANY_TYPES } from '../src/data/companyTypes';
import { compareValidationResults } from '../src/hooks/useValidation';
import { validateBatch } from '../src/services/validationService';
import { computeBatchInsights } from '../src/utils/batchInsights';
import { buildCsvContent, buildJsonContent, sanitizeCsvCell } from '../src/utils/exportCsv';
import { parseInput } from '../src/utils/parseInput';
import { extractIdentifiersFromFile } from '../src/utils/parseFile';
import { validateCIN } from '../src/utils/validateCIN';
import { validateLLPIN } from '../src/utils/validateLLPIN';

const REF_YEAR = 2026;

describe('parseInput', () => {
  it('returns empty results for empty input', () => {
    const parsed = parseInput('');
    assert.equal(parsed.items.length, 0);
    assert.equal(parsed.blankLinesSkipped, 0);
  });

  it('trims whitespace, preserves original line numbers, and skips blank lines', () => {
    const parsed = parseInput('  l22210mh1995plc084781 \n\n   \n  aaa-1234\r\n');
    assert.equal(parsed.items.length, 2);
    assert.equal(parsed.blankLinesSkipped, 3);
    assert.equal(parsed.items[0].lineNumber, 1);
    assert.equal(parsed.items[0].originalInput, 'l22210mh1995plc084781');
    assert.equal(parsed.items[0].normalizedInput, 'L22210MH1995PLC084781');
    assert.equal(parsed.items[1].lineNumber, 4);
    assert.equal(parsed.items[1].normalizedInput, 'AAA-1234');
  });

  it('flags oversized lines safely without crashing', () => {
    const longLine = 'A'.repeat(500);
    const parsed = parseInput(longLine);
    assert.equal(parsed.items.length, 1);
    assert.equal(parsed.items[0].isOversized, true);
    assert.equal(parsed.items[0].normalizedInput.length, 128);
  });

  it('enforces soft and hard batch limits', () => {
    const lines = Array.from({ length: 12 }, (_, idx) => `AAA-${String(idx).padStart(4, '0')}`).join('\n');
    const parsed = parseInput(lines, { softLimit: 5, hardLimit: 10 });
    assert.equal(parsed.isOverSoftLimit, true);
    assert.equal(parsed.isOverHardLimit, true);
    assert.equal(parsed.items.length, 10);
  });
});

describe('validateCIN', () => {
  it('accepts valid listed and unlisted CINs', () => {
    const listed = validateCIN('L22210MH1995PLC084781', { referenceYear: REF_YEAR });
    assert.equal(listed.isStructurallyValid, true);
    assert.equal(listed.errors.length, 0);

    const unlisted = validateCIN('U62011KA2021PTC148290', { referenceYear: REF_YEAR });
    assert.equal(unlisted.isStructurallyValid, true);
    assert.equal(unlisted.segments?.stateCode, 'KA');
  });

  it('accepts heritage incorporation year (1857) and current year (2026)', () => {
    assert.equal(validateCIN('U74999RJ1857PLC000649', { referenceYear: REF_YEAR }).isStructurallyValid, true);
    assert.equal(validateCIN('U62011MH2026PTC000001', { referenceYear: REF_YEAR }).isStructurallyValid, true);
  });

  it('rejects incorrect CIN lengths', () => {
    const short = validateCIN('U62011KA2021PTC14829', { referenceYear: REF_YEAR });
    assert.equal(short.isStructurallyValid, false);
    assert.equal(short.errors[0].code, 'CIN_LENGTH');

    const long = validateCIN('U62011KA2021PTC1482900', { referenceYear: REF_YEAR });
    assert.equal(long.isStructurallyValid, false);
    assert.equal(long.errors[0].code, 'CIN_LENGTH');
  });

  it('collects multiple positional errors simultaneously', () => {
    // Bad listing (X), non-numeric NIC (74A99), non-alpha state (M1), future year (2099),
    // non-alpha class (P9C), non-numeric serial (12345X)
    const result = validateCIN('X74A99M12099P9C12345X', { referenceYear: REF_YEAR });
    assert.equal(result.isStructurallyValid, false);
    const codes = result.errors.map((e) => e.code);
    assert.deepEqual(codes, [
      'INVALID_LISTING_STATUS',
      'INVALID_INDUSTRY_CODE',
      'INVALID_STATE_FORMAT',
      'YEAR_OUT_OF_RANGE',
      'INVALID_COMPANY_TYPE_FORMAT',
      'INVALID_REG_NUMBER',
    ]);
  });

  it('rejects pre-1850 years', () => {
    const result = validateCIN('U74999MH1849PTC000001', { referenceYear: REF_YEAR });
    assert.equal(result.isStructurallyValid, false);
    assert.equal(result.errors[0].code, 'YEAR_OUT_OF_RANGE');
  });
});

describe('validateLLPIN', () => {
  it('accepts valid AAA-1234 format and emits scope note warning', () => {
    const result = validateLLPIN('AAA-1234');
    assert.equal(result.isStructurallyValid, true);
    assert.equal(result.errors.length, 0);
    assert.equal(result.warnings[0].code, 'LLPIN_FORMAT_SCOPE');
  });

  it('flags missing hyphen with specific guidance', () => {
    const result = validateLLPIN('AAC1234');
    assert.equal(result.isStructurallyValid, false);
    assert.equal(result.errors[0].code, 'LLPIN_MISSING_HYPHEN');
  });

  it('rejects invalid length, wrong hyphen position, and invalid character types', () => {
    assert.equal(validateLLPIN('AA-1234').isStructurallyValid, false);
    assert.equal(validateLLPIN('AAA-12345').isStructurallyValid, false);
    assert.equal(validateLLPIN('A1A-1234').isStructurallyValid, false);
    assert.equal(validateLLPIN('AAA-12B4').isStructurallyValid, false);
    assert.equal(validateLLPIN('AA-A1234').isStructurallyValid, false);
  });
});

describe('validateBatch (orchestration, decoding & edge cases)', () => {
  it('decodes all recognized company classification codes as valid_known', () => {
    const codes = Object.keys(COMPANY_TYPES);
    const input = codes.map((code, i) => `U62011MH2020${code}${String(i + 1).padStart(6, '0')}`).join('\n');
    const batch = validateBatch(input, { referenceYear: REF_YEAR });
    assert.equal(batch.summary.validKnownCount, codes.length);
    assert.equal(batch.summary.invalidCount, 0);
    assert.equal(batch.summary.validWarningCount, 0);
  });

  it('accepts legacy state codes OR, TG, UR with legacy info warning', () => {
    const input = [
      'U72900OR2009PTC011245',
      'U85100TG2016NPL109823',
      'U62011UR2012PTC004321',
    ].join('\n');
    const batch = validateBatch(input, { referenceYear: REF_YEAR });
    assert.equal(batch.summary.validKnownCount, 3);
    assert.equal(batch.summary.invalidCount, 0);
    assert.equal(batch.results[0].state, 'Odisha');
    assert.equal(batch.results[0].stateIsLegacy, true);
    assert.equal(batch.results[1].state, 'Telangana');
    assert.equal(batch.results[2].state, 'Uttarakhand');
  });

  it('separates unrecognized-but-conforming codes from invalid format errors', () => {
    const input = [
      'U62011ZZ2023PTC000123', // unknown state
      'U74999MH2020XYZ123456', // unknown class
      'U04000MH2020PTC123456', // unmapped NIC-2008 division 04
    ].join('\n');
    const batch = validateBatch(input, { referenceYear: REF_YEAR });
    assert.equal(batch.summary.validCount, 3);
    assert.equal(batch.summary.validWarningCount, 3);
    assert.equal(batch.summary.invalidCount, 0);
    assert.equal(batch.results[0].isValid, true);
    assert.equal(batch.results[0].validationLevel, 'valid_unrecognized_code');
    assert.equal(batch.results[0].state, null);
    assert.equal(batch.results[1].companyType, null);
    assert.equal(batch.results[2].industryDivision, null);
  });

  it('keeps all company-only fields null for LLPINs and always sets registryVerified false', () => {
    const batch = validateBatch('  abc-0492  ', { referenceYear: REF_YEAR });
    const row = batch.results[0];
    assert.equal(row.entityType, 'LLP');
    assert.equal(row.isValid, true);
    assert.equal(row.validationLevel, 'valid_llpin');
    assert.equal(row.registryVerified, false);
    assert.equal(row.listingStatus, null);
    assert.equal(row.stateCode, null);
    assert.equal(row.state, null);
    assert.equal(row.incorporationYear, null);
    assert.equal(row.companyTypeCode, null);
    assert.equal(row.companyType, null);
    assert.equal(row.industryCode, null);
    assert.equal(row.industryDivision, null);
    assert.equal(row.registrationNumber, null);
  });

  it('preserves duplicates in row order and links back to the first matching line', () => {
    const input = [
      'U62011KA2021PTC148290',
      '',
      '  u62011ka2021ptc148290  ',
      'AAA-1234',
      'aaa-1234',
    ].join('\n');
    const batch = validateBatch(input, { referenceYear: REF_YEAR });
    assert.equal(batch.summary.totalRows, 4);
    assert.equal(batch.summary.uniqueCount, 2);
    assert.equal(batch.summary.duplicateCount, 2);
    assert.equal(batch.summary.blankLinesSkipped, 1);

    assert.equal(batch.results[0].isDuplicate, false);
    assert.equal(batch.results[1].isDuplicate, true);
    assert.equal(batch.results[1].duplicateOfLine, 1);
    assert.equal(batch.results[2].isDuplicate, false);
    assert.equal(batch.results[3].isDuplicate, true);
    assert.equal(batch.results[3].duplicateOfLine, 4);
  });

  it('handles oversized lines and empty/blank-only inputs gracefully', () => {
    const emptyBatch = validateBatch('\n   \n\t\n');
    assert.equal(emptyBatch.summary.totalRows, 0);
    assert.equal(emptyBatch.summary.blankLinesSkipped, 4);

    const hugeBatch = validateBatch('Z'.repeat(300));
    assert.equal(hugeBatch.results[0].isValid, false);
    assert.equal(hugeBatch.results[0].errors[0].code, 'OVERSIZED_LINE');
  });

  it('classifies malformed CINs containing stray hyphens as COMPANY rather than LLP', () => {
    const batch = validateBatch('U74999-MH2018PTC312456', { referenceYear: REF_YEAR });
    assert.equal(batch.results[0].entityType, 'COMPANY');
    assert.equal(batch.results[0].isValid, false);
    assert.ok(batch.results[0].errors.some((e) => e.code === 'CIN_LENGTH'));
  });

  it('recognizes legacy NIC-2004 division 34 and warns on Listed OPC combinations', () => {
    const batch = validateBatch('U34100MH2002PTC123456\nL62011DL2022OPC123456', { referenceYear: REF_YEAR });
    assert.equal(batch.results[0].validationLevel, 'valid_known');
    assert.match(batch.results[0].industryDivision ?? '', /NIC-2004/i);
    assert.equal(batch.results[1].isValid, true);
    assert.ok(batch.results[1].warnings.some((w) => w.code === 'LISTED_OPC_COMBINATION'));
  });
});

describe('exportCsv', () => {
  it('neutralizes formula-injection prefixes and escapes commas/quotes', () => {
    assert.equal(sanitizeCsvCell('=CMD("calc")'), `"'=CMD(""calc"")"`);
    assert.equal(sanitizeCsvCell('+1234'), "'+1234");
    assert.equal(sanitizeCsvCell('-500'), "'-500");
    assert.equal(sanitizeCsvCell('@SUM(A1)'), "'@SUM(A1)");
  });

  it('writes N/A for LLP company-only columns in exported CSV', () => {
    const batch = validateBatch('AAA-1234', { referenceYear: REF_YEAR });
    const csv = buildCsvContent(batch.results);
    assert.match(csv, /,LLP,N\/A,N\/A,N\/A,N\/A,N\/A,N\/A,N\/A,N\/A,N\/A,/);
  });

  it('includes registryVerified false and notice in JSON export', () => {
    const batch = validateBatch('L22210MH1995PLC084781', { referenceYear: REF_YEAR });
    const parsed = JSON.parse(buildJsonContent(batch.results));
    assert.equal(parsed.registryVerified, false);
    assert.equal(parsed.totalRows, 1);
    assert.match(parsed.notice, /does not verify live MCA/i);
  });
});

describe('extractIdentifiersFromFile', () => {
  it('extracts trimmed non-empty lines from plain TXT files', () => {
    const res = extractIdentifiersFromFile('\uFEFF  AAA-1234  \n\nL22210MH1995PLC084781\n', 'batch.txt');
    assert.equal(res.extractedCount, 2);
    assert.equal(res.skippedHeader, false);
    assert.equal(res.text, 'AAA-1234\nL22210MH1995PLC084781');
  });

  it('detects the CIN column inside quoted CSV files and skips the header', () => {
    const csv = [
      'Company Name,"CIN / LLPIN",Notes',
      '"Acme, Ltd.",U62011KA2021PTC148290,Active',
      '"Beta LLP",AAA-1234,"Quoted, note"',
    ].join('\n');
    const res = extractIdentifiersFromFile(csv, 'entities.csv');
    assert.equal(res.skippedHeader, true);
    assert.equal(res.columnUsed, 'CIN / LLPIN');
    assert.equal(res.extractedCount, 2);
    assert.equal(res.text, 'U62011KA2021PTC148290\nAAA-1234');
  });

  it('falls back to the first column when no header matches', () => {
    const csv = 'L22210MH1995PLC084781,Mumbai\nAAA-1234,Bengaluru';
    const res = extractIdentifiersFromFile(csv, 'raw.csv');
    assert.equal(res.skippedHeader, false);
    assert.equal(res.columnUsed, 'Column 1');
    assert.equal(res.text, 'L22210MH1995PLC084781\nAAA-1234');
  });
});

describe('compareValidationResults', () => {
  it('keeps null years at the end regardless of sort direction', () => {
    const batch = validateBatch('U62011KA2021PTC148290\nL22210MH1995PLC084781\nAAA-1234', {
      referenceYear: REF_YEAR,
    });
    const asc = [...batch.results].sort((a, b) => compareValidationResults(a, b, 'year', 'asc'));
    const desc = [...batch.results].sort((a, b) => compareValidationResults(a, b, 'year', 'desc'));
    assert.deepEqual(
      asc.map((r) => r.incorporationYear),
      [1995, 2021, null],
    );
    assert.deepEqual(
      desc.map((r) => r.incorporationYear),
      [2021, 1995, null],
    );
  });

  it('sorts by status severity (invalid, warning, valid)', () => {
    const batch = validateBatch('L22210MH1995PLC084781\nU62011ZZ2023PTC000123\nBAD', {
      referenceYear: REF_YEAR,
    });
    const sorted = [...batch.results].sort((a, b) => compareValidationResults(a, b, 'status', 'asc'));
    assert.deepEqual(
      sorted.map((r) => r.validationLevel),
      ['invalid_format', 'valid_unrecognized_code', 'valid_known'],
    );
  });
});

describe('computeBatchInsights', () => {
  it('returns null when there are no valid company CIN records', () => {
    const batch = validateBatch('AAA-1234\nINVALID', { referenceYear: REF_YEAR });
    assert.equal(computeBatchInsights(batch.results), null);
  });

  it('excludes duplicates, invalid rows, and LLPINs from company distributions', () => {
    const batch = validateBatch(
      [
        'L22210MH1995PLC084781',
        'L22210MH1995PLC084781',
        'U62011KA2021PTC148290',
        'AAA-1234',
        'INVALID-INPUT',
      ].join('\n'),
      { referenceYear: REF_YEAR },
    );
    const insights = computeBatchInsights(batch.results);
    assert.ok(insights);
    assert.equal(insights.uniqueValidCompanyCount, 2);
    assert.equal(insights.listedCount, 1);
    assert.equal(insights.unlistedCount, 1);
    assert.equal(insights.listedPercentage, 50);
    assert.equal(insights.unlistedPercentage, 50);
    assert.deepEqual(insights.yearRange, { min: 1995, max: 2021 });
  });

  it('merges counts accurately for states, classes, and NIC divisions sorted descending', () => {
    const batch = validateBatch(
      [
        'U62011MH2020PTC100001',
        'U62011MH2021PTC100002',
        'L22210KA2018PLC100003',
      ].join('\n'),
      { referenceYear: REF_YEAR },
    );
    const insights = computeBatchInsights(batch.results);
    assert.ok(insights);
    assert.equal(insights.topStates[0].count, 2);
    assert.match(insights.topStates[0].label, /Maharashtra/);
    assert.equal(insights.topCompanyTypes[0].key, 'PTC');
    assert.equal(insights.topCompanyTypes[0].count, 2);
    assert.equal(insights.topNicDivisions[0].key, '62');
    assert.equal(insights.topNicDivisions[0].count, 2);
  });
});

