import type { ValidationIssue } from '../types/validation';
import { createIssue, ERROR_MESSAGES } from './errorMessages';

export const CIN_LENGTH = 21;
export const MIN_INCORPORATION_YEAR = 1850;

export interface CinStructuralResult {
  isStructurallyValid: boolean;
  errors: ValidationIssue[];
  segments: {
    listingStatus: string;
    industryCode: string;
    stateCode: string;
    incorporationYear: string;
    companyTypeCode: string;
    registrationNumber: string;
  } | null;
}

export interface ValidateCinOptions {
  /** Overrides current year for deterministic unit testing. */
  referenceYear?: number;
}

/**
 * Performs pure structural validation on a normalized (trimmed, uppercased) CIN string.
 *
 * Collects every positional failure rather than stopping at the first error so
 * compliance reviewers can fix malformed identifiers in a single pass.
 *
 * Does NOT verify whether state/class/NIC codes exist in MCA tables—that belongs
 * in the decoding layer so unrecognized-but-conforming codes are distinguished
 * from structural format errors.
 */
export function validateCIN(
  normalizedInput: string,
  options: ValidateCinOptions = {},
): CinStructuralResult {
  const maxYear = options.referenceYear ?? new Date().getFullYear();
  const errors: ValidationIssue[] = [];

  if (/\s/.test(normalizedInput)) {
    errors.push(createIssue('FORMAT', 'INTERNAL_WHITESPACE', ERROR_MESSAGES.internalWhitespace));
  }

  if (/[^A-Z0-9\s]/.test(normalizedInput)) {
    errors.push(createIssue('FORMAT', 'INVALID_CHARACTERS', ERROR_MESSAGES.invalidCharacters));
  }

  if (normalizedInput.length !== CIN_LENGTH) {
    errors.push(createIssue('FORMAT', 'CIN_LENGTH', ERROR_MESSAGES.cinLength(normalizedInput.length)));
    return {
      isStructurallyValid: false,
      errors,
      segments: null,
    };
  }

  const listingStatus = normalizedInput.slice(0, 1);
  const industryCode = normalizedInput.slice(1, 6);
  const stateCode = normalizedInput.slice(6, 8);
  const incorporationYear = normalizedInput.slice(8, 12);
  const companyTypeCode = normalizedInput.slice(12, 15);
  const registrationNumber = normalizedInput.slice(15, 21);

  if (listingStatus !== 'L' && listingStatus !== 'U') {
    errors.push(createIssue('LISTING', 'INVALID_LISTING_STATUS', ERROR_MESSAGES.cinListingStatus(listingStatus)));
  }

  if (!/^[0-9]{5}$/.test(industryCode)) {
    errors.push(createIssue('INDUSTRY', 'INVALID_INDUSTRY_CODE', ERROR_MESSAGES.cinIndustryCode(industryCode)));
  }

  if (!/^[A-Z]{2}$/.test(stateCode)) {
    errors.push(createIssue('STATE', 'INVALID_STATE_FORMAT', ERROR_MESSAGES.cinStateCodeFormat(stateCode)));
  }

  if (!/^[0-9]{4}$/.test(incorporationYear)) {
    errors.push(createIssue('YEAR', 'INVALID_YEAR_FORMAT', ERROR_MESSAGES.cinYearFormat(incorporationYear)));
  } else {
    const numericYear = Number.parseInt(incorporationYear, 10);
    if (numericYear < MIN_INCORPORATION_YEAR || numericYear > maxYear) {
      errors.push(
        createIssue(
          'YEAR',
          'YEAR_OUT_OF_RANGE',
          ERROR_MESSAGES.cinYearRange(numericYear, MIN_INCORPORATION_YEAR, maxYear),
        ),
      );
    }
  }

  if (!/^[A-Z]{3}$/.test(companyTypeCode)) {
    errors.push(
      createIssue('COMPANY_TYPE', 'INVALID_COMPANY_TYPE_FORMAT', ERROR_MESSAGES.cinCompanyTypeFormat(companyTypeCode)),
    );
  }

  if (!/^[0-9]{6}$/.test(registrationNumber)) {
    errors.push(
      createIssue('REG_NUMBER', 'INVALID_REG_NUMBER', ERROR_MESSAGES.cinRegistrationNumber(registrationNumber)),
    );
  }

  return {
    isStructurallyValid: errors.length === 0,
    errors,
    segments: {
      listingStatus,
      industryCode,
      stateCode,
      incorporationYear,
      companyTypeCode,
      registrationNumber,
    },
  };
}
