import { useEffect, useRef, useState } from 'react';
import { AlertTriangle, Check, CheckCircle2, Copy, Info, X, XCircle } from 'lucide-react';
import { NIC_VINTAGE_NOTE } from '../data/industryCodes';
import type { ValidationResult } from '../types/validation';

interface ResultDetailsProps {
  row: ValidationResult | null;
  onClose: () => void;
}

interface SegmentItem {
  range: string;
  label: string;
  value: string;
  decoded: string;
  accentClass: string;
}

function buildCinSegments(row: ValidationResult): SegmentItem[] | null {
  if (row.entityType !== 'COMPANY' || row.normalizedInput.length !== 21) {
    return null;
  }

  const errorBySegment = new Map<string, string>();
  for (const err of row.errors) {
    if (!errorBySegment.has(err.segment)) {
      errorBySegment.set(err.segment, err.message);
    }
  }

  const warningBySegment = new Map<string, string>();
  for (const warning of row.warnings) {
    if (!warningBySegment.has(warning.segment)) {
      warningBySegment.set(warning.segment, warning.message);
    }
  }

  const styleFor = (segmentKey: string, validStyle: string) => {
    if (errorBySegment.has(segmentKey)) {
      return 'border-red-300 bg-red-50 text-red-900';
    }
    if (warningBySegment.has(segmentKey)) {
      return 'border-amber-300 bg-amber-50 text-amber-950';
    }
    return validStyle;
  };

  return [
    {
      range: '1',
      label: 'Listing',
      value: row.normalizedInput.slice(0, 1),
      decoded: errorBySegment.get('LISTING') ?? row.listingStatus ?? 'Not decoded',
      accentClass: styleFor('LISTING', 'border-blue-200 bg-blue-50/70 text-blue-900'),
    },
    {
      range: '2–6',
      label: 'NIC Code',
      value: row.normalizedInput.slice(1, 6),
      decoded:
        errorBySegment.get('INDUSTRY') ??
        (row.industryDivision
          ? `Section ${row.industrySection}: ${row.industryDivision}`
          : warningBySegment.get('INDUSTRY') ?? 'Not decoded'),
      accentClass: styleFor('INDUSTRY', 'border-slate-200 bg-slate-50 text-slate-900'),
    },
    {
      range: '7–8',
      label: 'State / ROC',
      value: row.normalizedInput.slice(6, 8),
      decoded:
        errorBySegment.get('STATE') ??
        (row.state
          ? `${row.state}${row.stateIsLegacy ? ' (legacy code)' : ''}`
          : warningBySegment.get('STATE') ?? 'Not decoded'),
      accentClass: styleFor('STATE', 'border-emerald-200 bg-emerald-50/70 text-emerald-900'),
    },
    {
      range: '9–12',
      label: 'Year',
      value: row.normalizedInput.slice(8, 12),
      decoded:
        errorBySegment.get('YEAR') ??
        (row.incorporationYear ? `Incorporated in ${row.incorporationYear}` : 'Not decoded'),
      accentClass: styleFor('YEAR', 'border-slate-200 bg-slate-50 text-slate-900'),
    },
    {
      range: '13–15',
      label: 'Class',
      value: row.normalizedInput.slice(12, 15),
      decoded:
        errorBySegment.get('COMPANY_TYPE') ??
        row.companyType ??
        warningBySegment.get('COMPANY_TYPE') ??
        'Not decoded',
      accentClass: styleFor('COMPANY_TYPE', 'border-indigo-200 bg-indigo-50/70 text-indigo-900'),
    },
    {
      range: '16–21',
      label: 'ROC Serial',
      value: row.normalizedInput.slice(15, 21),
      decoded: errorBySegment.get('REG_NUMBER') ?? 'Unique registration number issued by ROC',
      accentClass: styleFor('REG_NUMBER', 'border-slate-200 bg-slate-50 text-slate-900'),
    },
  ];
}

export function ResultDetails({ row, onClose }: ResultDetailsProps) {
  const [copiedId, setCopiedId] = useState(false);
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    setCopiedId(false);
  }, [row?.lineNumber, row?.normalizedInput]);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (!row) return;
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [row, onClose]);

  if (!row) return null;

  const handleCopyIdentifier = async () => {
    try {
      await navigator.clipboard.writeText(row.normalizedInput);
    } catch {
      const helper = document.createElement('textarea');
      helper.value = row.normalizedInput;
      helper.setAttribute('readonly', '');
      helper.style.position = 'fixed';
      helper.style.opacity = '0';
      document.body.appendChild(helper);
      helper.select();
      document.execCommand('copy');
      document.body.removeChild(helper);
    }

    setCopiedId(true);
    if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
    copyTimerRef.current = window.setTimeout(() => setCopiedId(false), 1800);
  };

  const segments = buildCinSegments(row);
  const isLlp = row.entityType === 'LLP';

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-labelledby="detail-drawer-title"
    >
      <div
        className="fixed inset-0 bg-slate-900/35 backdrop-blur-[2px] transition-opacity"
        onClick={onClose}
        aria-hidden="true"
      />

      <aside className="relative w-full max-w-lg bg-white h-full border-l border-slate-200 overflow-y-auto flex flex-col animate-drawer-in">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-4 sticky top-0 bg-white z-10">
          <div className="min-w-0">
            <p className="text-xs text-slate-500 tabular-nums">Line {row.lineNumber}</p>
            <h2
              id="detail-drawer-title"
              className="font-mono text-base font-semibold text-slate-900 truncate mt-0.5"
            >
              {row.normalizedInput}
            </h2>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={handleCopyIdentifier}
              aria-label={`Copy identifier ${row.normalizedInput}`}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
            >
              {copiedId ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-700" aria-hidden="true" />
                  Copied
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                  Copy
                </>
              )}
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close details panel"
              className="p-2 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer shrink-0"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="p-6 space-y-6 flex-1">
          {/* Status summary */}
          <div className="flex flex-col gap-2 pb-5 border-b border-slate-200">
            <div className="flex items-center gap-2">
              {!row.isValid ? (
                <>
                  <XCircle className="w-5 h-5 text-red-700 shrink-0" aria-hidden="true" />
                  <span className="text-sm font-semibold text-red-700">Invalid Format</span>
                </>
              ) : row.validationLevel === 'valid_unrecognized_code' ? (
                <>
                  <AlertTriangle className="w-5 h-5 text-amber-700 shrink-0" aria-hidden="true" />
                  <span className="text-sm font-semibold text-amber-800">
                    Valid Structure · Unrecognized Code
                  </span>
                </>
              ) : (
                <>
                  <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0" aria-hidden="true" />
                  <span className="text-sm font-semibold text-emerald-700">
                    {isLlp ? 'Valid LLPIN Format' : 'Valid CIN Format'}
                  </span>
                </>
              )}
            </div>

            <div className="text-xs text-slate-500 flex flex-wrap items-center gap-x-2 gap-y-1">
              <span>
                Entity:{' '}
                <strong className="text-slate-700 font-medium">
                  {row.entityType === 'COMPANY' ? 'Company (CIN)' : isLlp ? 'Limited Liability Partnership (LLPIN)' : 'Unknown'}
                </strong>
              </span>
              <span aria-hidden="true">·</span>
              <span>Registry existence: Not verified (format only)</span>
              {row.isDuplicate && row.duplicateOfLine !== null && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-amber-800 font-medium">
                    Duplicate of line {row.duplicateOfLine}
                  </span>
                </>
              )}
            </div>

            {row.originalInput !== row.normalizedInput && (
              <p className="text-xs text-slate-500 mt-1">
                Original input:{' '}
                <span className="font-mono text-slate-700">{row.originalInput}</span>
              </p>
            )}
          </div>

          {/* Errors */}
          {row.errors.length > 0 && (
            <section aria-label="Validation errors" className="space-y-2.5">
              <h3 className="text-xs font-semibold text-slate-900">
                Validation Errors ({row.errors.length})
              </h3>
              <ul className="divide-y divide-red-100 border border-red-200 rounded-lg bg-red-50/40">
                {row.errors.map((err, index) => (
                  <li key={`${err.code}-${index}`} className="px-4 py-3 text-sm text-red-900">
                    <div className="text-xs font-medium text-red-700">{err.segment.replace('_', ' ')}</div>
                    <p className="mt-0.5 text-[13px] leading-5">{err.message}</p>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {/* Warnings */}
          {row.warnings.length > 0 && (
            <section aria-label="Notes and warnings" className="space-y-2.5">
              <h3 className="text-xs font-semibold text-slate-900">
                Notes & Warnings ({row.warnings.length})
              </h3>
              <ul className="divide-y divide-amber-100 border border-amber-200 rounded-lg bg-amber-50/40">
                {row.warnings.map((warning, index) => (
                  <li key={`${warning.code}-${index}`} className="px-4 py-3 text-sm text-amber-950">
                    <p className="text-[13px] leading-5">{warning.message}</p>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {/* CIN Segment Breakdown */}
          {segments && (
            <section aria-label="CIN segment breakdown" className="space-y-3">
              <h3 className="text-xs font-semibold text-slate-900">21-Character Segment Breakdown</h3>

              <div className="bg-slate-900 rounded-xl p-3.5 border border-slate-800">
                <div className="flex flex-wrap gap-1.5 font-mono text-xs sm:text-[13px]">
                  {segments.map((seg) => {
                    const hasError = row.errors.some(
                      (e) =>
                        (seg.range === '1' && e.segment === 'LISTING') ||
                        (seg.range === '2–6' && e.segment === 'INDUSTRY') ||
                        (seg.range === '7–8' && e.segment === 'STATE') ||
                        (seg.range === '9–12' && e.segment === 'YEAR') ||
                        (seg.range === '13–15' && e.segment === 'COMPANY_TYPE') ||
                        (seg.range === '16–21' && e.segment === 'REG_NUMBER'),
                    );
                    const hasWarning =
                      !hasError &&
                      row.warnings.some(
                        (w) =>
                          (seg.range === '1' && w.segment === 'LISTING') ||
                          (seg.range === '2–6' && w.segment === 'INDUSTRY') ||
                          (seg.range === '7–8' && w.segment === 'STATE') ||
                          (seg.range === '13–15' && w.segment === 'COMPANY_TYPE'),
                      );

                    const darkSegClass = hasError
                      ? 'border-red-400 bg-red-500/20 text-red-100'
                      : hasWarning
                        ? 'border-amber-400 bg-amber-500/20 text-amber-100'
                        : 'border-slate-700 bg-slate-800/80 text-slate-100';

                    return (
                      <div
                        key={seg.range}
                        className={`flex-1 min-w-[54px] border rounded-md px-2 py-2 text-center ${darkSegClass}`}
                      >
                        <div className="font-semibold tracking-wider tabular-nums">{seg.value}</div>
                        <div className="text-[10px] font-sans opacity-75 mt-0.5 whitespace-nowrap">
                          {seg.label}
                        </div>
                        <div className="text-[9px] font-mono opacity-60 mt-0.5 tabular-nums">
                          {seg.range}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <dl className="divide-y divide-slate-200 border border-slate-200 rounded-lg mt-3">
                {segments.map((seg) => (
                  <div key={seg.range} className="px-4 py-3 flex items-start justify-between gap-4">
                    <div>
                      <dt className="text-xs font-medium text-slate-500">
                        {seg.label}{' '}
                        <span className="font-mono text-[11px] text-slate-400">
                          (pos {seg.range})
                        </span>
                      </dt>
                      <dd className="text-[13px] text-slate-900 mt-0.5">{seg.decoded}</dd>
                    </div>
                    <span className="font-mono text-sm font-medium text-slate-900 shrink-0 tabular-nums">
                      {seg.value}
                    </span>
                  </div>
                ))}
              </dl>

              <p className="text-xs text-slate-500 flex items-start gap-2 pt-1">
                <Info className="w-3.5 h-3.5 mt-0.5 shrink-0 text-slate-400" aria-hidden="true" />
                <span>{NIC_VINTAGE_NOTE}</span>
              </p>
            </section>
          )}

          {/* LLP explanation */}
          {isLlp && row.isValid && (
            <section aria-label="LLPIN structure explanation" className="space-y-3">
              <h3 className="text-xs font-semibold text-slate-900">Decoded Structure</h3>
              <dl className="divide-y divide-slate-200 border border-slate-200 rounded-lg">
                <div className="px-4 py-3 flex items-center justify-between gap-4">
                  <dt className="text-xs text-slate-500">Alphabetical Prefix (pos 1–3)</dt>
                  <dd className="font-mono text-sm font-medium text-slate-900">
                    {row.normalizedInput.slice(0, 3)}
                  </dd>
                </div>
                <div className="px-4 py-3 flex items-center justify-between gap-4">
                  <dt className="text-xs text-slate-500">Sequential Serial (pos 5–8)</dt>
                  <dd className="font-mono text-sm font-medium text-slate-900 tabular-nums">
                    {row.normalizedInput.slice(4, 8)}
                  </dd>
                </div>
                <div className="px-4 py-3 flex items-center justify-between gap-4">
                  <dt className="text-xs text-slate-500">Listing / State / Year / Class</dt>
                  <dd className="text-xs text-slate-500">Not applicable (not encoded in LLPIN)</dd>
                </div>
              </dl>
            </section>
          )}
        </div>

        <div className="px-6 py-4 border-t border-slate-200 bg-slate-50 text-xs text-slate-500">
          This breakdown verifies identifier format and decodes embedded segments locally. Always confirm active entity status on the official MCA portal.
        </div>
      </aside>
    </div>
  );
}
