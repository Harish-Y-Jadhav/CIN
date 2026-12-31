import type { ValidationSummary } from '../types/validation';

interface SummaryCardsProps {
  summary: ValidationSummary;
}

export function SummaryCards({ summary }: SummaryCardsProps) {
  const stats = [
    {
      label: 'Total Rows',
      value: summary.totalRows,
      detail: `${summary.uniqueCount.toLocaleString()} unique`,
      accent: 'text-slate-900',
    },
    {
      label: 'Valid Format',
      value: summary.validCount,
      detail:
        summary.validWarningCount > 0
          ? `${summary.validWarningCount.toLocaleString()} with warnings`
          : 'All codes recognized',
      accent: 'text-emerald-700',
    },
    {
      label: 'Invalid Format',
      value: summary.invalidCount,
      detail:
        summary.unknownCount > 0
          ? `${summary.unknownCount} unrecognized format`
          : summary.invalidCount === 0
            ? 'No structural errors'
            : 'See row details',
      accent: summary.invalidCount > 0 ? 'text-red-700' : 'text-slate-900',
    },
    {
      label: 'Companies (CIN)',
      value: summary.companyCount,
      detail: '21-char format candidates',
      accent: 'text-slate-900',
    },
    {
      label: 'LLPs (LLPIN)',
      value: summary.llpCount,
      detail: 'No metadata encoded',
      accent: 'text-slate-900',
    },
    {
      label: 'Duplicates',
      value: summary.duplicateCount,
      detail:
        summary.blankLinesSkipped > 0
          ? `${summary.blankLinesSkipped.toLocaleString()} blank skipped`
          : 'Preserved in row order',
      accent: summary.duplicateCount > 0 ? 'text-amber-700' : 'text-slate-900',
    },
  ];

  return (
    <section
      aria-label="Validation summary metrics"
      className="bg-white border border-slate-200 rounded-xl overflow-hidden"
    >
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 divide-x divide-y lg:divide-y-0 divide-slate-200">
        {stats.map((item) => (
          <div key={item.label} className="px-4 py-4 sm:px-5">
            <div className="text-xs font-medium text-slate-500">{item.label}</div>
            <div className={`mt-1 text-2xl font-semibold tracking-tight font-mono tabular-nums ${item.accent}`}>
              {item.value.toLocaleString()}
            </div>
            <div className="mt-1 text-xs text-slate-500 truncate">{item.detail}</div>
          </div>
        ))}
      </div>
    </section>
  );
}
