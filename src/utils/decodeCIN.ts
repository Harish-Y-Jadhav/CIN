import { lookupCompanyType } from '../data/companyTypes';
import { lookupNicDivision } from '../data/industryCodes';
import { lookupStateCode } from '../data/stateCodes';
import type { ValidationIssue } from '../types/validation';
import { createIssue, WARNING_MESSAGES } from './errorMessages';
import type { CinStructuralResult } from './validateCIN';

export interface DecodedCinData {
  listingStatus: 'Listed' | 'Unlisted';
  stateCode: string;
  state: string | null;
  stateIsLegacy: boolean;
  incorporationYear: number;
  companyTypeCode: string;
  companyType: string | null;
  industryCode: string;
  industryDivision: string | null;
  industrySection: string | null;
  registrationNumber: string;
  warnings: ValidationIssue[];
  hasUnrecognizedCode: boolean;
}

/**
 * Decodes a structurally valid 21-character CIN against recognized MCA reference data.
 *
 * Unrecognized codes emit warnings and set `hasUnrecognizedCode = true` instead of
 * failing format validity, because official code tables evolve over time.
 */
export function decodeCIN(segments: NonNullable<CinStructuralResult['segments']>): DecodedCinData {
  const warnings: ValidationIssue[] = [];
  let hasUnrecognizedCode = false;

  const listingStatus: 'Listed' | 'Unlisted' = segments.listingStatus === 'L' ? 'Listed' : 'Unlisted';
  const incorporationYear = Number.parseInt(segments.incorporationYear, 10);

  const stateEntry = lookupStateCode(segments.stateCode);
  let state: string | null = null;
  let stateIsLegacy = false;

  if (stateEntry) {
    state = stateEntry.name;
    if (stateEntry.isLegacy && stateEntry.canonicalCode) {
      stateIsLegacy = true;
      warnings.push(
        createIssue(
          'STATE',
          'LEGACY_STATE_CODE',
          WARNING_MESSAGES.legacyStateCode(stateEntry.code, stateEntry.canonicalCode, stateEntry.name),
        ),
      );
    }
  } else {
    hasUnrecognizedCode = true;
    warnings.push(
      createIssue('STATE', 'UNKNOWN_STATE_CODE', WARNING_MESSAGES.unknownStateCode(segments.stateCode)),
    );
  }

  const companyTypeEntry = lookupCompanyType(segments.companyTypeCode);
  let companyType: string | null = null;
  if (companyTypeEntry) {
    companyType = companyTypeEntry.label;
  } else {
    hasUnrecognizedCode = true;
    warnings.push(
      createIssue(
        'COMPANY_TYPE',
        'UNKNOWN_COMPANY_TYPE',
        WARNING_MESSAGES.unknownCompanyType(segments.companyTypeCode),
      ),
    );
  }

  const nicEntry = lookupNicDivision(segments.industryCode);
  let industryDivision: string | null = null;
  let industrySection: string | null = null;
  if (nicEntry) {
    industryDivision = nicEntry.title;
    industrySection = nicEntry.section;
  } else {
    hasUnrecognizedCode = true;
    const division = segments.industryCode.slice(0, 2);
    warnings.push(
      createIssue(
        'INDUSTRY',
        'UNKNOWN_NIC_DIVISION',
        WARNING_MESSAGES.unknownNicDivision(division),
      ),
    );
  }

  if (listingStatus === 'Listed' && segments.companyTypeCode === 'OPC') {
    warnings.push(
      createIssue('LISTING', 'LISTED_OPC_COMBINATION', WARNING_MESSAGES.listedOpcCombination),
    );
  }

  return {
    listingStatus,
    stateCode: segments.stateCode,
    state,
    stateIsLegacy,
    incorporationYear,
    companyTypeCode: segments.companyTypeCode,
    companyType,
    industryCode: segments.industryCode,
    industryDivision,
    industrySection,
    registrationNumber: segments.registrationNumber,
    warnings,
    hasUnrecognizedCode,
  };
}
