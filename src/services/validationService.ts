import type {
  BatchValidationResponse,
  EntityType,
  ValidationResult,
  ValidationSummary,
} from '../types/validation';
import { decodeCIN } from '../utils/decodeCIN';
import { createIssue, ERROR_MESSAGES } from '../utils/errorMessages';
import { MAX_LINE_LENGTH, parseInput, type ParseOptions } from '../utils/parseInput';
import { CIN_LENGTH, validateCIN } from '../utils/validateCIN';
import { LLPIN_LENGTH, validateLLPIN } from '../utils/validateLLPIN';

export interface ValidateBatchOptions extends ParseOptions {
  referenceYear?: number;
}

/**
 * Classifies whether a normalized identifier looks like an LLPIN candidate,
 * a CIN candidate, or an unrecognizable string.
 */
function classifyCandidate(normalizedInput: string): EntityType {
  if (
    normalizedInput.length === CIN_LENGTH ||
    (normalizedInput.length >= 16 && normalizedInput.length <= 26)
  ) {
    return 'COMPANY';
  }

  if (
    normalizedInput.includes('-') ||
    /^[A-Z]{3}[0-9]{4}$/.test(normalizedInput) ||
    (normalizedInput.length >= 6 && normalizedInput.length <= 10 && /[A-Z]/.test(normalizedInput))
  ) {
    return 'LLP';
  }

  return 'UNKNOWN';
}

function emptyDecodedFields() {
  return {
    listingStatus: null,
    stateCode: null,
    state: null,
    stateIsLegacy: false,
    incorporationYear: null,
    companyTypeCode: null,
    companyType: null,
    industryCode: null,
    industryDivision: null,
    industrySection: null,
    registrationNumber: null,
  } as const;
}

export function validateIdentifier(
  originalInput: string,
  normalizedInput: string,
  lineNumber: number,
  isOversized = false,
  referenceYear?: number,
): Omit<ValidationResult, 'isDuplicate' | 'duplicateOfLine'> {
  if (isOversized) {
    return {
      lineNumber,
      originalInput: `${originalInput.slice(0, MAX_LINE_LENGTH)}…`,
      normalizedInput,
      entityType: 'UNKNOWN',
      isValid: false,
      validationLevel: 'invalid_format',
      registryVerified: false,
      errors: [
        createIssue(
          'FORMAT',
          'OVERSIZED_LINE',
          ERROR_MESSAGES.oversizedInput(MAX_LINE_LENGTH, originalInput.length),
        ),
      ],
      warnings: [],
      ...emptyDecodedFields(),
    };
  }

  const candidateType = classifyCandidate(normalizedInput);

  if (candidateType === 'LLP') {
    const llpinResult = validateLLPIN(normalizedInput);
    return {
      lineNumber,
      originalInput,
      normalizedInput,
      entityType: 'LLP',
      isValid: llpinResult.isStructurallyValid,
      validationLevel: llpinResult.isStructurallyValid ? 'valid_llpin' : 'invalid_format',
      registryVerified: false,
      errors: llpinResult.errors,
      warnings: llpinResult.warnings,
      ...emptyDecodedFields(),
    };
  }

  if (candidateType === 'COMPANY') {
    const cinResult = validateCIN(normalizedInput, { referenceYear });
    if (!cinResult.isStructurallyValid || !cinResult.segments) {
      return {
        lineNumber,
        originalInput,
        normalizedInput,
        entityType: 'COMPANY',
        isValid: false,
        validationLevel: 'invalid_format',
        registryVerified: false,
        errors: cinResult.errors,
        warnings: [],
        ...emptyDecodedFields(),
      };
    }

    const decoded = decodeCIN(cinResult.segments);
    return {
      lineNumber,
      originalInput,
      normalizedInput,
      entityType: 'COMPANY',
      isValid: true,
      validationLevel: decoded.hasUnrecognizedCode ? 'valid_unrecognized_code' : 'valid_known',
      registryVerified: false,
      errors: [],
      warnings: decoded.warnings,
      listingStatus: decoded.listingStatus,
      stateCode: decoded.stateCode,
      state: decoded.state,
      stateIsLegacy: decoded.stateIsLegacy,
      incorporationYear: decoded.incorporationYear,
      companyTypeCode: decoded.companyTypeCode,
      companyType: decoded.companyType,
      industryCode: decoded.industryCode,
      industryDivision: decoded.industryDivision,
      industrySection: decoded.industrySection,
      registrationNumber: decoded.registrationNumber,
    };
  }

  const errors = [];
  if (/\s/.test(normalizedInput)) {
    errors.push(createIssue('FORMAT', 'INTERNAL_WHITESPACE', ERROR_MESSAGES.internalWhitespace));
  }
  errors.push(
    createIssue(
      'FORMAT',
      'UNRECOGNIZED_LENGTH',
      ERROR_MESSAGES.unrecognizedLength(normalizedInput.length),
    ),
  );

  return {
    lineNumber,
    originalInput,
    normalizedInput,
    entityType: 'UNKNOWN',
    isValid: false,
    validationLevel: 'invalid_format',
    registryVerified: false,
    errors,
    warnings: [],
    ...emptyDecodedFields(),
  };
}

/**
 * Validates a multiline batch of CIN and LLPIN identifiers deterministically.
 *
 * Duplicate handling policy:
 * Preserves every non-empty row in original line order so users can reconcile
 * results 1:1 with spreadsheets. Subsequent occurrences of the same normalized
 * identifier are marked `isDuplicate: true` with `duplicateOfLine`.
 */
export function validateBatch(
  rawText: string,
  options: ValidateBatchOptions = {},
): BatchValidationResponse {
  const parsed = parseInput(rawText, options);
  const firstSeenLine = new Map<string, number>();
  const results: ValidationResult[] = [];

  let duplicateCount = 0;
  let validKnownCount = 0;
  let validWarningCount = 0;
  let invalidCount = 0;
  let companyCount = 0;
  let llpCount = 0;
  let unknownCount = 0;

  for (const item of parsed.items) {
    const existingLine = firstSeenLine.get(item.normalizedInput);
    const isDuplicate = !item.isOversized && existingLine !== undefined;
    const duplicateOfLine = isDuplicate ? existingLine : null;

    if (!item.isOversized && existingLine === undefined) {
      firstSeenLine.set(item.normalizedInput, item.lineNumber);
    }

    if (isDuplicate) {
      duplicateCount += 1;
    }

    const base = validateIdentifier(
      item.originalInput,
      item.normalizedInput,
      item.lineNumber,
      item.isOversized,
      options.referenceYear,
    );

    results.push({
      ...base,
      isDuplicate,
      duplicateOfLine,
    });

    if (base.entityType === 'COMPANY') {
      companyCount += 1;
    } else if (base.entityType === 'LLP') {
      llpCount += 1;
    } else {
      unknownCount += 1;
    }

    if (!base.isValid) {
      invalidCount += 1;
    } else if (base.validationLevel === 'valid_unrecognized_code') {
      validWarningCount += 1;
    } else {
      validKnownCount += 1;
    }
  }

  const validCount = validKnownCount + validWarningCount;
  const uniqueCount = firstSeenLine.size;

  const summary: ValidationSummary = {
    totalRows: results.length,
    uniqueCount,
    duplicateCount,
    blankLinesSkipped: parsed.blankLinesSkipped,
    validCount,
    validKnownCount,
    validWarningCount,
    invalidCount,
    companyCount,
    llpCount,
    unknownCount,
  };

  return {
    results,
    summary,
    isOverSoftLimit: parsed.isOverSoftLimit,
    isOverHardLimit: parsed.isOverHardLimit,
    hardLimit: parsed.hardLimit,
    softLimit: parsed.softLimit,
    processedAt: new Date().toISOString(),
  };
}

// Re-export length constants for UI documentation & validation specs.
export { CIN_LENGTH, LLPIN_LENGTH };
