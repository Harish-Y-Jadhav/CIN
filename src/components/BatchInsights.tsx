import { useMemo, useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import type { ValidationResult } from '../types/validation';
import { computeBatchInsights, type DistributionItem } from '../utils/batchInsights';

interface BatchInsightsProps {
  results: ValidationResult[];
}

function DistributionColumn({
  title,
  items,
  barClass,
}: {
  title: string;
  items: DistributionItem[];
  barClass: string;
}) {
  return (
    <div className="space-y-3 min-w-0">
      <h3 className="text-xs font-semibold text-slate-700">{title}</h3>
      <ul className="space-y-2.5">
        {items.map((item) => (
          <li key={item.key} className="space-y-1">
            <div className="flex items-baseline justify-between gap-2 text-xs">
              <span className="text-slate-700 truncate" title={item.label}>
                {item.label}
              </span>
              <span className="font-mono tabular-nums text-slate-500 shrink-0">
                {item.count}{' '}
                <span className="text-slate-400">({item.percentage}%)</span>
              </span>
            </div>
            <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full ${barClass}`}
                style={{ width: `${Math.max(item.percentage, item.count > 0 ? 4 : 0)}%` }}
              />
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function BatchInsights({ results }: BatchInsightsProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const insights = useMemo(() => computeBatchInsights(results), [results]);

  if (!insights || insights.uniqueValidCompanyCount < 2) {
    return null;
  }

  return (
    <section
      aria-label="Batch composition breakdown"
      className="bg-white border border-slate-200 rounded-xl overflow-hidden print:break-inside-avoid"
    >
      <button
        type="button"
        onClick={() => setIsExpanded((prev) => !prev)}
        aria-expanded={isExpanded}
        className="w-full px-5 py-3.5 sm:px-6 flex items-center justify-between gap-4 text-left hover:bg-slate-50/70 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue-600"
      >
        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1 min-w-0">
          <span className="text-sm font-semibold text-slate-900">Batch Breakdown</span>
          <span className="text-xs text-slate-500 tabular-nums">
            {insights.uniqueValidCompanyCount.toLocaleString()} unique valid compan{insights.uniqueValidCompanyCount === 1 ? 'y' : 'ies'}
            {' · '}
            {insights.listedCount} listed, {insights.unlistedCount} unlisted
            {insights.yearRange
              ? ` · Incorporated ${insights.yearRange.min === insights.yearRange.max ? insights.yearRange.min : `${insights.yearRange.min}–${insights.yearRange.max}`}`
              : ''}
          </span>
        </div>

        <span className="inline-flex items-center gap-1 text-xs font-medium text-blue-700 shrink-0 print:hidden">
          {isExpanded ? 'Hide' : 'Show'}
          {isExpanded ? (
            <ChevronUp className="w-4 h-4" aria-hidden="true" />
          ) : (
            <ChevronDown className="w-4 h-4" aria-hidden="true" />
          )}
        </span>
      </button>

      {isExpanded && (
        <div className="px-5 py-5 sm:px-6 border-t border-slate-200 space-y-6">
          {/* Listed vs Unlisted split bar */}
          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-semibold text-slate-700">Listing Status Split</span>
              <div className="flex items-center gap-4 tabular-nums">
                <span className="inline-flex items-center gap-1.5 text-slate-600">
                  <span className="w-2 h-2 rounded-full bg-blue-700 inline-block" aria-hidden="true" />
                  Listed: <strong className="font-mono text-slate-900">{insights.listedCount}</strong> ({insights.listedPercentage}%)
                </span>
                <span className="inline-flex items-center gap-1.5 text-slate-600">
                  <span className="w-2 h-2 rounded-full bg-slate-400 inline-block" aria-hidden="true" />
                  Unlisted: <strong className="font-mono text-slate-900">{insights.unlistedCount}</strong> ({insights.unlistedPercentage}%)
                </span>
              </div>
            </div>
            <div className="h-2.5 w-full bg-slate-200 rounded-full overflow-hidden flex">
              {insights.listedCount > 0 && (
                <div
                  className="h-full bg-blue-700"
                  style={{ width: `${insights.listedPercentage}%` }}
                />
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-1">
            <DistributionColumn
              title="Top States / ROC Jurisdictions"
              items={insights.topStates}
              barClass="bg-emerald-600"
            />
            <DistributionColumn
              title="Company Classifications"
              items={insights.topCompanyTypes}
              barClass="bg-indigo-600"
            />
            <DistributionColumn
              title="Top NIC Industry Divisions"
              items={insights.topNicDivisions}
              barClass="bg-slate-600"
            />
          </div>

          <p className="text-[11px] text-slate-500 pt-1 border-t border-slate-100">
            Computed locally from unique, structurally valid company CINs only. Duplicates and LLPINs are excluded so company-only attributes are never double-counted or fabricated.
          </p>
        </div>
      )}
    </section>
  );
}
