import type { ValidationIssue } from '../types/validation';

export function createIssue(
  segment: ValidationIssue['segment'],
  code: string,
  message: string,
): ValidationIssue {
  return { segment, code, message };
}

export const ERROR_MESSAGES = {
  oversizedInput: (maxLength: number, actualLength: number) =>
    `Input exceeds the maximum supported line length of ${maxLength} characters (received ${actualLength}).`,
  internalWhitespace:
    'Identifier contains internal spaces or tabs. Remove embedded whitespace and try again.',
  invalidCharacters:
    'Identifier contains unsupported characters. Use only letters (A–Z), digits (0–9), and a hyphen (-) for LLPINs.',
  unrecognizedLength: (length: number) =>
    `Unrecognized length (${length} characters). Expected 21 characters for a CIN or 8 characters (AAA-1234) for an LLPIN.`,
  cinLength: (length: number) =>
    `CIN must be exactly 21 characters long (received ${length}).`,
  cinListingStatus: (char: string) =>
    `Position 1 (listing status) must be "L" (Listed) or "U" (Unlisted); found "${char}".`,
  cinIndustryCode: (segment: string) =>
    `Positions 2–6 (NIC industry code) must be 5 numeric digits; found "${segment}".`,
  cinStateCodeFormat: (segment: string) =>
    `Positions 7–8 (state/ROC code) must be 2 letters (A–Z); found "${segment}".`,
  cinYearFormat: (segment: string) =>
    `Positions 9–12 (incorporation year) must be 4 numeric digits; found "${segment}".`,
  cinYearRange: (year: number, minYear: number, maxYear: number) =>
    `Incorporation year ${year} is outside the expected range (${minYear}–${maxYear}).`,
  cinCompanyTypeFormat: (segment: string) =>
    `Positions 13–15 (company class code) must be 3 letters (A–Z); found "${segment}".`,
  cinRegistrationNumber: (segment: string) =>
    `Positions 16–21 (ROC registration number) must be 6 numeric digits; found "${segment}".`,
  llpinMissingHyphen:
    'Missing hyphen after the 3rd letter. Expected LLPIN format is AAA-1234 (8 characters including hyphen).',
  llpinLength: (length: number) =>
    `LLPIN must be exactly 8 characters long including the hyphen (format AAA-1234); received ${length}.`,
  llpinHyphenPosition:
    'Hyphen must appear at position 4 (format AAA-1234).',
  llpinPrefix: (prefix: string) =>
    `First 3 characters of an LLPIN must be letters (A–Z); found "${prefix}".`,
  llpinSuffix: (suffix: string) =>
    `Last 4 characters of an LLPIN must be numeric digits (0–9); found "${suffix}".`,
};

export const WARNING_MESSAGES = {
  unknownStateCode: (code: string) =>
    `State/ROC code "${code}" is not in the standard recognized mapping. Confirm against MCA records—it may be a newer sub-jurisdiction code or a typo.`,
  legacyStateCode: (code: string, canonicalCode: string, stateName: string) =>
    `Legacy ROC code "${code}" for ${stateName} (updated abbreviation: "${canonicalCode}"). Valid on historical CINs.`,
  unknownCompanyType: (code: string) =>
    `Company class code "${code}" is not in the standard recognized mapping. Confirm against MCA records.`,
  unknownNicDivision: (division: string) =>
    `NIC division "${division}" is not mapped in the local NIC-2008 reference table. The code may be from a different classification version or invalid.`,
  listedOpcCombination:
    'One Person Companies (OPC) are normally Unlisted ("U"). Confirm this "L" (Listed) + "OPC" combination against official MCA records.',
  llpinFormatScope:
    'LLPIN format (AAA-1234) is shared with Foreign LLPINs (FLLPINs) and encodes no state, year, or business metadata.',
};
