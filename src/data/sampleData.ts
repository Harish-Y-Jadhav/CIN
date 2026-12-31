/**
 * Illustrative mixed sample input demonstrating:
 * - Listed and unlisted CINs
 * - Multiple company classifications (PLC, PTC, OPC, NPL, GOI)
 * - Legacy ROC state codes (TG, OR)
 * - Heritage incorporation year (1857)
 * - Structurally valid CINs with unrecognized codes (warnings, not hard failures)
 * - Valid LLPINs (including whitespace & lowercase normalization)
 * - Invalid formats (missing hyphen, wrong listing indicator, multi-error CIN)
 * - Duplicate identifier and blank lines
 *
 * Note: These samples are provided strictly for format validation and decoding demos.
 */
export const SAMPLE_BATCH_INPUT = [
  'L22210MH1995PLC084781',
  'U62011KA2021PTC148290',
  'U74999DL2019OPC351042',
  'U85100TG2016NPL109823',
  'U72900OR2009PTC011245',
  'U40100DL2004GOI123456',
  'U74999RJ1857PLC000649',
  'U62011ZZ2023PTC000123',
  'U74999MH2020XYZ123456',
  '',
  'AAA-1234',
  '  abb-0492  ',
  'AAC1234',
  'X74999MH2018PTC312456',
  'U74A99M12099P9C12345',
  '  u62011ka2021ptc148290  ',
  'AA-12345',
].join('\n');
