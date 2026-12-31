import type { ParseInputResult, ParsedLine } from '../types/validation';

export const SOFT_BATCH_LIMIT = 5000;
export const HARD_BATCH_LIMIT = 10000;
export const MAX_LINE_LENGTH = 128;

export interface ParseOptions {
  softLimit?: number;
  hardLimit?: number;
  maxLineLength?: number;
}

/**
 * Splits raw multiline input into structured non-empty records while preserving
 * 1-based source line numbers and exact original text for traceability.
 *
 * Blank lines are skipped and counted so Excel/CSV pastes remain clean.
 * Oversized lines are flagged before validation to avoid expensive regex work.
 */
export function parseInput(rawText: string, options: ParseOptions = {}): ParseInputResult {
  const softLimit = options.softLimit ?? SOFT_BATCH_LIMIT;
  const hardLimit = options.hardLimit ?? HARD_BATCH_LIMIT;
  const maxLineLength = options.maxLineLength ?? MAX_LINE_LENGTH;

  if (!rawText) {
    return {
      items: [],
      totalRawLines: 0,
      blankLinesSkipped: 0,
      isOverSoftLimit: false,
      isOverHardLimit: false,
      hardLimit,
      softLimit,
    };
  }

  const lines = rawText.split(/\r\n|\r|\n/);
  const items: ParsedLine[] = [];
  let blankLinesSkipped = 0;

  for (let i = 0; i < lines.length; i += 1) {
    const rawLine = lines[i];
    const trimmed = rawLine.trim();

    if (trimmed.length === 0) {
      blankLinesSkipped += 1;
      continue;
    }

    const isOversized = trimmed.length > maxLineLength;
    items.push({
      lineNumber: i + 1,
      originalInput: trimmed,
      normalizedInput: isOversized ? trimmed.slice(0, maxLineLength).toUpperCase() : trimmed.toUpperCase(),
      isOversized,
    });
  }

  const isOverHardLimit = items.length > hardLimit;
  const isOverSoftLimit = items.length > softLimit;

  return {
    items: isOverHardLimit ? items.slice(0, hardLimit) : items,
    totalRawLines: lines.length,
    blankLinesSkipped,
    isOverSoftLimit,
    isOverHardLimit,
    hardLimit,
    softLimit,
  };
}
