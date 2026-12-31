export interface CompanyTypeEntry {
  code: string;
  label: string;
  description: string;
}

/**
 * Recognized 3-letter MCA company classification / ownership codes
 * occupying characters 13–15 of a 21-character CIN.
 */
export const COMPANY_TYPES: Readonly<Record<string, CompanyTypeEntry>> = {
  PTC: {
    code: 'PTC',
    label: 'Private Limited Company',
    description: 'Privately held company limited by shares.',
  },
  PLC: {
    code: 'PLC',
    label: 'Public Limited Company',
    description: 'Public company limited by shares.',
  },
  OPC: {
    code: 'OPC',
    label: 'One Person Company',
    description: 'Private company structured with a single shareholder.',
  },
  NPL: {
    code: 'NPL',
    label: 'Not-for-Profit Company (Section 8)',
    description: 'Licensed non-profit / Section 8 (formerly Section 25) entity.',
  },
  GOI: {
    code: 'GOI',
    label: 'Government of India Company',
    description: 'Central government enterprise (51%+ government shareholding).',
  },
  SGC: {
    code: 'SGC',
    label: 'State Government Company',
    description: 'State government enterprise (51%+ state shareholding).',
  },
  FTC: {
    code: 'FTC',
    label: 'Subsidiary of a Foreign Company',
    description: 'Indian private subsidiary incorporated by a foreign company.',
  },
  FLC: {
    code: 'FLC',
    label: 'Financial Lease Company (Public)',
    description: 'Public company classified for financial leasing operations.',
  },
  GAP: {
    code: 'GAP',
    label: 'General Association Public',
    description: 'Public company limited by guarantee (club, trade body, association).',
  },
  GAT: {
    code: 'GAT',
    label: 'General Association Private',
    description: 'Private company limited by guarantee.',
  },
  ULL: {
    code: 'ULL',
    label: 'Unlimited Liability Company (Public)',
    description: 'Public company where members carry unlimited liability.',
  },
  ULT: {
    code: 'ULT',
    label: 'Unlimited Liability Company (Private)',
    description: 'Private company where members carry unlimited liability.',
  },
};

export function lookupCompanyType(code: string): CompanyTypeEntry | null {
  return COMPANY_TYPES[code.toUpperCase()] ?? null;
}
