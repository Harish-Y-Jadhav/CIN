export interface StateCodeEntry {
  code: string;
  name: string;
  isLegacy?: boolean;
  canonicalCode?: string;
  note?: string;
}

/**
 * Recognized Indian State and Union Territory ROC jurisdiction codes
 * appearing in characters 7–8 of a 21-character MCA Corporate Identity Number (CIN).
 *
 * Includes legacy state abbreviations (OR, TG, UR) alongside updated codes (OD, TS, UT)
 * because historical CINs retain their issued abbreviation unless re-issued.
 *
 * Note on reported expansion/sub-jurisdiction codes (e.g., DC, MR, ME, UW, WR):
 * Because authoritative consolidated MCA lists vary across notifications, such codes
 * are intentionally NOT treated as guaranteed standard entries here. If encountered in
 * a structurally valid CIN, the validator marks the record as valid_unrecognized_code
 * with an explanatory warning rather than falsely rejecting it.
 */
export const STATE_CODES: Readonly<Record<string, StateCodeEntry>> = {
  AN: { code: 'AN', name: 'Andaman and Nicobar Islands' },
  AP: { code: 'AP', name: 'Andhra Pradesh' },
  AR: { code: 'AR', name: 'Arunachal Pradesh' },
  AS: { code: 'AS', name: 'Assam' },
  BR: { code: 'BR', name: 'Bihar' },
  CG: { code: 'CG', name: 'Chhattisgarh' },
  CH: { code: 'CH', name: 'Chandigarh' },
  DD: { code: 'DD', name: 'Daman and Diu' },
  DL: { code: 'DL', name: 'Delhi' },
  DN: { code: 'DN', name: 'Dadra and Nagar Haveli' },
  GA: { code: 'GA', name: 'Goa' },
  GJ: { code: 'GJ', name: 'Gujarat' },
  HP: { code: 'HP', name: 'Himachal Pradesh' },
  HR: { code: 'HR', name: 'Haryana' },
  JH: { code: 'JH', name: 'Jharkhand' },
  JK: { code: 'JK', name: 'Jammu and Kashmir' },
  KA: { code: 'KA', name: 'Karnataka' },
  KL: { code: 'KL', name: 'Kerala' },
  LA: { code: 'LA', name: 'Ladakh' },
  LD: { code: 'LD', name: 'Lakshadweep' },
  MH: { code: 'MH', name: 'Maharashtra' },
  ML: { code: 'ML', name: 'Meghalaya' },
  MN: { code: 'MN', name: 'Manipur' },
  MP: { code: 'MP', name: 'Madhya Pradesh' },
  MZ: { code: 'MZ', name: 'Mizoram' },
  NL: { code: 'NL', name: 'Nagaland' },
  OD: { code: 'OD', name: 'Odisha' },
  OR: {
    code: 'OR',
    name: 'Odisha',
    isLegacy: true,
    canonicalCode: 'OD',
    note: 'Legacy ROC code for Odisha (updated abbreviation: OD).',
  },
  PB: { code: 'PB', name: 'Punjab' },
  PY: { code: 'PY', name: 'Puducherry' },
  RJ: { code: 'RJ', name: 'Rajasthan' },
  SK: { code: 'SK', name: 'Sikkim' },
  TG: {
    code: 'TG',
    name: 'Telangana',
    isLegacy: true,
    canonicalCode: 'TS',
    note: 'Initial ROC code for Telangana (updated abbreviation: TS).',
  },
  TN: { code: 'TN', name: 'Tamil Nadu' },
  TR: { code: 'TR', name: 'Tripura' },
  TS: { code: 'TS', name: 'Telangana' },
  UP: { code: 'UP', name: 'Uttar Pradesh' },
  UR: {
    code: 'UR',
    name: 'Uttarakhand',
    isLegacy: true,
    canonicalCode: 'UT',
    note: 'Legacy ROC code for Uttarakhand (updated abbreviation: UT).',
  },
  UT: { code: 'UT', name: 'Uttarakhand' },
  WB: { code: 'WB', name: 'West Bengal' },
};

export function lookupStateCode(code: string): StateCodeEntry | null {
  return STATE_CODES[code.toUpperCase()] ?? null;
}
