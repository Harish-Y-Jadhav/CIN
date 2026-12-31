export interface NicDivisionEntry {
  division: string;
  section: string;
  title: string;
}

/**
 * Broad 2-digit NIC-2008 division lookup for characters 2–3 of the 5-digit
 * industry code inside a CIN.
 *
 * Important limitation:
 * MCA locks the 5-digit industry code based on the NIC version active at
 * incorporation (e.g., NIC-2004 for older companies, NIC-2008 for modern CINs).
 * The same 5-digit code can occasionally shift meaning across NIC revisions,
 * so this tool decodes at the broad 2-digit division level and displays a
 * vintage caveat rather than claiming exact sub-class precision.
 */
export const NIC_VINTAGE_NOTE =
  'Decoded at broad 2-digit division level using NIC-2008. Legacy CINs incorporated under NIC-2004 may differ in classification.';

export const NIC_DIVISIONS: Readonly<Record<string, NicDivisionEntry>> = {
  '01': { division: '01', section: 'A', title: 'Crop and animal production, hunting and related activities' },
  '02': { division: '02', section: 'A', title: 'Forestry and logging' },
  '03': { division: '03', section: 'A', title: 'Fishing and aquaculture' },
  '05': { division: '05', section: 'B', title: 'Mining of coal and lignite' },
  '06': { division: '06', section: 'B', title: 'Extraction of crude petroleum and natural gas' },
  '07': { division: '07', section: 'B', title: 'Mining of metal ores' },
  '08': { division: '08', section: 'B', title: 'Other mining and quarrying' },
  '09': { division: '09', section: 'B', title: 'Mining support service activities' },
  '10': { division: '10', section: 'C', title: 'Manufacture of food products' },
  '11': { division: '11', section: 'C', title: 'Manufacture of beverages' },
  '12': { division: '12', section: 'C', title: 'Manufacture of tobacco products' },
  '13': { division: '13', section: 'C', title: 'Manufacture of textiles' },
  '14': { division: '14', section: 'C', title: 'Manufacture of wearing apparel' },
  '15': { division: '15', section: 'C', title: 'Manufacture of leather and related products' },
  '16': { division: '16', section: 'C', title: 'Manufacture of wood and wood products' },
  '17': { division: '17', section: 'C', title: 'Manufacture of paper and paper products' },
  '18': { division: '18', section: 'C', title: 'Printing and reproduction of recorded media' },
  '19': { division: '19', section: 'C', title: 'Manufacture of coke and refined petroleum products' },
  '20': { division: '20', section: 'C', title: 'Manufacture of chemicals and chemical products' },
  '21': { division: '21', section: 'C', title: 'Manufacture of pharmaceuticals and medicinal products' },
  '22': { division: '22', section: 'C', title: 'Manufacture of rubber and plastics products' },
  '23': { division: '23', section: 'C', title: 'Manufacture of other non-metallic mineral products' },
  '24': { division: '24', section: 'C', title: 'Manufacture of basic metals' },
  '25': { division: '25', section: 'C', title: 'Manufacture of fabricated metal products' },
  '26': { division: '26', section: 'C', title: 'Manufacture of computer, electronic and optical products' },
  '27': { division: '27', section: 'C', title: 'Manufacture of electrical equipment' },
  '28': { division: '28', section: 'C', title: 'Manufacture of machinery and equipment' },
  '29': { division: '29', section: 'C', title: 'Manufacture of motor vehicles, trailers and semi-trailers' },
  '30': { division: '30', section: 'C', title: 'Manufacture of other transport equipment' },
  '31': { division: '31', section: 'C', title: 'Manufacture of furniture' },
  '32': { division: '32', section: 'C', title: 'Other manufacturing' },
  '33': { division: '33', section: 'C', title: 'Repair and installation of machinery and equipment' },
  '34': { division: '34', section: 'C', title: 'Manufacture of motor vehicles, trailers and semi-trailers (legacy NIC-2004 division)' },
  '35': { division: '35', section: 'D', title: 'Electricity, gas, steam and air conditioning supply' },
  '36': { division: '36', section: 'E', title: 'Water collection, treatment and supply' },
  '37': { division: '37', section: 'E', title: 'Sewerage' },
  '38': { division: '38', section: 'E', title: 'Waste collection, treatment, disposal and recovery' },
  '39': { division: '39', section: 'E', title: 'Remediation activities and other waste management' },
  '40': { division: '40', section: 'D', title: 'Electricity, gas and water supply (legacy NIC-2004 division)' },
  '41': { division: '41', section: 'F', title: 'Construction of buildings' },
  '42': { division: '42', section: 'F', title: 'Civil engineering' },
  '43': { division: '43', section: 'F', title: 'Specialized construction activities' },
  '45': { division: '45', section: 'G', title: 'Wholesale/retail trade and repair of motor vehicles' },
  '46': { division: '46', section: 'G', title: 'Wholesale trade (except motor vehicles)' },
  '47': { division: '47', section: 'G', title: 'Retail trade (except motor vehicles)' },
  '49': { division: '49', section: 'H', title: 'Land transport and transport via pipelines' },
  '50': { division: '50', section: 'H', title: 'Water transport' },
  '51': { division: '51', section: 'H', title: 'Air transport' },
  '52': { division: '52', section: 'H', title: 'Warehousing and support activities for transportation' },
  '53': { division: '53', section: 'H', title: 'Postal and courier activities' },
  '55': { division: '55', section: 'I', title: 'Accommodation' },
  '56': { division: '56', section: 'I', title: 'Food and beverage service activities' },
  '58': { division: '58', section: 'J', title: 'Publishing activities' },
  '59': { division: '59', section: 'J', title: 'Motion picture, video, television and music production' },
  '60': { division: '60', section: 'J', title: 'Programming and broadcasting activities' },
  '61': { division: '61', section: 'J', title: 'Telecommunications' },
  '62': { division: '62', section: 'J', title: 'Computer programming, consultancy and related activities' },
  '63': { division: '63', section: 'J', title: 'Information service activities' },
  '64': { division: '64', section: 'K', title: 'Financial service activities (except insurance and pension)' },
  '65': { division: '65', section: 'K', title: 'Insurance, reinsurance and pension funding' },
  '66': { division: '66', section: 'K', title: 'Other financial and insurance auxiliary activities' },
  '67': { division: '67', section: 'K', title: 'Activities auxiliary to financial intermediation (legacy NIC-2004)' },
  '68': { division: '68', section: 'L', title: 'Real estate activities' },
  '69': { division: '69', section: 'M', title: 'Legal and accounting activities' },
  '70': { division: '70', section: 'M', title: 'Head offices and management consultancy activities' },
  '71': { division: '71', section: 'M', title: 'Architecture, engineering and technical testing' },
  '72': { division: '72', section: 'M', title: 'Scientific research and development' },
  '73': { division: '73', section: 'M', title: 'Advertising and market research' },
  '74': { division: '74', section: 'M', title: 'Other professional, scientific and technical activities' },
  '75': { division: '75', section: 'M', title: 'Veterinary activities' },
  '77': { division: '77', section: 'N', title: 'Rental and leasing activities' },
  '78': { division: '78', section: 'N', title: 'Employment activities' },
  '79': { division: '79', section: 'N', title: 'Travel agency, tour operator and reservation services' },
  '80': { division: '80', section: 'N', title: 'Security and investigation activities' },
  '81': { division: '81', section: 'N', title: 'Services to buildings and landscape activities' },
  '82': { division: '82', section: 'N', title: 'Office administrative and business support activities' },
  '84': { division: '84', section: 'O', title: 'Public administration, defence and compulsory social security' },
  '85': { division: '85', section: 'P', title: 'Education' },
  '86': { division: '86', section: 'Q', title: 'Human health activities' },
  '87': { division: '87', section: 'Q', title: 'Residential care activities' },
  '88': { division: '88', section: 'Q', title: 'Social work activities without accommodation' },
  '90': { division: '90', section: 'R', title: 'Creative, arts and entertainment activities' },
  '91': { division: '91', section: 'R', title: 'Libraries, archives, museums and cultural activities' },
  '92': { division: '92', section: 'R', title: 'Gambling and betting activities' },
  '93': { division: '93', section: 'R', title: 'Sports, amusement and recreation activities' },
  '94': { division: '94', section: 'S', title: 'Activities of membership organizations' },
  '95': { division: '95', section: 'S', title: 'Repair of computers and personal/household goods' },
  '96': { division: '96', section: 'S', title: 'Other personal service activities' },
  '97': { division: '97', section: 'T', title: 'Activities of households as employers' },
  '98': { division: '98', section: 'T', title: 'Undifferentiated goods/services-producing household activities' },
  '99': { division: '99', section: 'U', title: 'Activities of extraterritorial organizations and bodies' },
};

export function lookupNicDivision(fiveDigitCode: string): NicDivisionEntry | null {
  if (!/^\d{5}$/.test(fiveDigitCode)) {
    return null;
  }
  const division = fiveDigitCode.slice(0, 2);
  return NIC_DIVISIONS[division] ?? null;
}
