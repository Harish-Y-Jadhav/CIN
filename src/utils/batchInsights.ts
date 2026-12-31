import type { ValidationResult } from '../types/validation';

export interface DistributionItem {
  key: string;
  label: string;
  count: number;
  percentage: number;
}

export interface BatchInsightsData {
  uniqueValidCompanyCount: number;
  listedCount: number;
  unlistedCount: number;
  listedPercentage: number;
  unlistedPercentage: number;
  topStates: DistributionItem[];
  topCompanyTypes: DistributionItem[];
  topNicDivisions: DistributionItem[];
  yearRange: { min: number; max: number } | null;
}

function buildTopItems(
  counts: Map<string, { label: string; count: number }>,
  total: number,
  limit = 5,
): DistributionItem[] {
  return [...counts.entries()]
    .map(([key, entry]) => ({
      key,
      label: entry.label,
      count: entry.count,
      percentage: total > 0 ? Math.round((entry.count / total) * 100) : 0,
    }))
    .sort((a, b) => b.count - a.count || a.label.localeCompare(b.label))
    .slice(0, limit);
}

/**
 * Computes deterministic portfolio/batch distribution metrics from unique,
 * structurally valid Company CIN records.
 *
 * Excludes duplicates so counts are never inflated, and excludes LLPINs so
 * company-only fields (listing status, state, class, NIC, year) are never
 * fabricated or distorted.
 */
export function computeBatchInsights(results: ValidationResult[]): BatchInsightsData | null {
  const uniqueValidCompanies = results.filter(
    (row) => row.entityType === 'COMPANY' && row.isValid && !row.isDuplicate,
  );

  const total = uniqueValidCompanies.length;
  if (total === 0) {
    return null;
  }

  let listedCount = 0;
  let unlistedCount = 0;
  let minYear = Number.POSITIVE_INFINITY;
  let maxYear = Number.NEGATIVE_INFINITY;

  const stateCounts = new Map<string, { label: string; count: number }>();
  const classCounts = new Map<string, { label: string; count: number }>();
  const nicCounts = new Map<string, { label: string; count: number }>();

  for (const row of uniqueValidCompanies) {
    if (row.listingStatus === 'Listed') listedCount += 1;
    if (row.listingStatus === 'Unlisted') unlistedCount += 1;

    if (row.incorporationYear !== null) {
      if (row.incorporationYear < minYear) minYear = row.incorporationYear;
      if (row.incorporationYear > maxYear) maxYear = row.incorporationYear;
    }

    const stateKey = row.state ?? row.stateCode ?? 'Unknown';
    const stateLabel = row.state
      ? row.stateCode
        ? `${row.state} (${row.stateCode})`
        : row.state
      : row.stateCode ?? 'Unknown';
    const prevState = stateCounts.get(stateKey);
    stateCounts.set(stateKey, { label: stateLabel, count: (prevState?.count ?? 0) + 1 });

    const classKey = row.companyTypeCode ?? 'Unknown';
    const classLabel = row.companyType ? `${row.companyTypeCode} · ${row.companyType}` : classKey;
    const prevClass = classCounts.get(classKey);
    classCounts.set(classKey, { label: classLabel, count: (prevClass?.count ?? 0) + 1 });

    const nicDiv = row.industryCode ? row.industryCode.slice(0, 2) : 'Unknown';
    const nicLabel = row.industryDivision ? `${nicDiv} · ${row.industryDivision}` : `Division ${nicDiv}`;
    const prevNic = nicCounts.get(nicDiv);
    nicCounts.set(nicDiv, { label: nicLabel, count: (prevNic?.count ?? 0) + 1 });
  }

  return {
    uniqueValidCompanyCount: total,
    listedCount,
    unlistedCount,
    listedPercentage: Math.round((listedCount / total) * 100),
    unlistedPercentage: Math.round((unlistedCount / total) * 100),
    topStates: buildTopItems(stateCounts, total, 5),
    topCompanyTypes: buildTopItems(classCounts, total, 5),
    topNicDivisions: buildTopItems(nicCounts, total, 5),
    yearRange:
      Number.isFinite(minYear) && Number.isFinite(maxYear)
        ? { min: minYear, max: maxYear }
        : null,
  };
}
