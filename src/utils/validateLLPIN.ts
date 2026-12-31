import type { ValidationIssue } from '../types/validation';
import { createIssue, ERROR_MESSAGES, WARNING_MESSAGES } from './errorMessages';

export const LLPIN_LENGTH = 8;

export interface LlpinValidationResult {
  isStructurallyValid: boolean;
  errors: ValidationIssue[];
  warnings: ValidationIssue[];
}

/**
 * Validates a normalized (trimmed, uppercased) MCA LLPIN string against
 * the strict 8-character format: AAA-1234 (3 letters, hyphen, 4 digits).
 *
 * Does NOT fabricate state, incorporation year, listing status, industry,
 * or company classification because LLPINs carry no embedded metadata.
 * Note: Missing hyphens are reported as errors rather than silently inserted.
 */
export function validateLLPIN(normalizedInput: string): LlpinValidationResult {
  const errors: ValidationIssue[] = [];
  const warnings: ValidationIssue[] = [];

  if (/\s/.test(normalizedInput)) {
    errors.push(createIssue('FORMAT', 'INTERNAL_WHITESPACE', ERROR_MESSAGES.internalWhitespace));
  }

  if (/[^A-Z0-9-\s]/.test(normalizedInput)) {
    errors.push(createIssue('FORMAT', 'INVALID_CHARACTERS', ERROR_MESSAGES.invalidCharacters));
  }

  // Catch missing-hyphen LLPINs (e.g. AAA1234) explicitly with targeted guidance.
  if (normalizedInput.length === 7 && /^[A-Z]{3}[0-9]{4}$/.test(normalizedInput)) {
    errors.push(createIssue('LLPIN', 'LLPIN_MISSING_HYPHEN', ERROR_MESSAGES.llpinMissingHyphen));
    return {
      isStructurallyValid: false,
      errors,
      warnings,
    };
  }

  if (normalizedInput.length !== LLPIN_LENGTH) {
    errors.push(createIssue('FORMAT', 'LLPIN_LENGTH', ERROR_MESSAGES.llpinLength(normalizedInput.length)));
    return {
      isStructurallyValid: false,
      errors,
      warnings,
    };
  }

  const prefix = normalizedInput.slice(0, 3);
  const separator = normalizedInput.charAt(3);
  const suffix = normalizedInput.slice(4, 8);

  if (separator !== '-') {
    errors.push(createIssue('LLPIN', 'LLPIN_HYPHEN_POSITION', ERROR_MESSAGES.llpinHyphenPosition));
  }

  if (!/^[A-Z]{3}$/.test(prefix)) {
    errors.push(createIssue('LLPIN', 'LLPIN_INVALID_PREFIX', ERROR_MESSAGES.llpinPrefix(prefix)));
  }

  if (!/^[0-9]{4}$/.test(suffix)) {
    errors.push(createIssue('LLPIN', 'LLPIN_INVALID_SUFFIX', ERROR_MESSAGES.llpinSuffix(suffix)));
  }

  if (errors.length === 0) {
    warnings.push(createIssue('LLPIN', 'LLPIN_FORMAT_SCOPE', WARNING_MESSAGES.llpinFormatScope));
  }

  return {
    isStructurallyValid: errors.length === 0,
    errors,
    warnings,
  };
}
