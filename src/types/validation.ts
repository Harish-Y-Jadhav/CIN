/**
 * Core types for the deterministic CIN & LLPIN validation and decoding engine.
 *
 * Important semantic guarantee:
 * `isValid: true` means structural format validity only.
 * `registryVerified` is always `false` because this application runs locally
 * in the browser and does not query live MCA records.
 */

export type EntityType = 'COMPANY' | 'LLP' | 'UNKNOWN';

export type ValidationLevel =
  | 'valid_known'
  | 'valid_unrecognized_code'
  | 'valid_llpin'
  | 'invalid_format';

export type ValidationSegment =
  | 'FORMAT'
  | 'LISTING'
  | 'INDUSTRY'
  | 'STATE'
  | 'YEAR'
  | 'COMPANY_TYPE'
  | 'REG_NUMBER'
  | 'LLPIN';

export interface ValidationIssue {
  segment: ValidationSegment;
  code: string;
  message: string;
}

export interface ParsedLine {
  lineNumber: number;
  originalInput: string;
  normalizedInput: string;
  isOversized: boolean;
}

export interface ParseInputResult {
  items: ParsedLine[];
  totalRawLines: number;
  blankLinesSkipped: number;
  isOverSoftLimit: boolean;
  isOverHardLimit: boolean;
  hardLimit: number;
  softLimit: number;
}

export interface ValidationResult {
  lineNumber: number;
  originalInput: string;
  normalizedInput: string;
  entityType: EntityType;
  isValid: boolean;
  validationLevel: ValidationLevel;
  registryVerified: false;
  isDuplicate: boolean;
  duplicateOfLine: number | null;
  errors: ValidationIssue[];
  warnings: ValidationIssue[];
  // Decoded CIN metadata (always null for LLPIN and invalid entries)
  listingStatus: 'Listed' | 'Unlisted' | null;
  stateCode: string | null;
  state: string | null;
  stateIsLegacy: boolean;
  incorporationYear: number | null;
  companyTypeCode: string | null;
  companyType: string | null;
  industryCode: string | null;
  industryDivision: string | null;
  industrySection: string | null;
  registrationNumber: string | null;
}

export interface ValidationSummary {
  totalRows: number;
  uniqueCount: number;
  duplicateCount: number;
  blankLinesSkipped: number;
  validCount: number;
  validKnownCount: number;
  validWarningCount: number;
  invalidCount: number;
  companyCount: number;
  llpCount: number;
  unknownCount: number;
}

export interface BatchValidationResponse {
  results: ValidationResult[];
  summary: ValidationSummary;
  isOverSoftLimit: boolean;
  isOverHardLimit: boolean;
  hardLimit: number;
  softLimit: number;
  processedAt: string;
}

export type FilterCategory =
  | 'all'
  | 'valid'
  | 'warnings'
  | 'invalid'
  | 'companies'
  | 'llps';

export type SortField = 'line' | 'identifier' | 'status' | 'entity' | 'state' | 'year';

export type SortDirection = 'asc' | 'desc';
