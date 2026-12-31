import { AlertTriangle, ArrowDown, ArrowUp, ArrowUpDown, CheckCircle2, ChevronRight, XCircle } from 'lucide-react';
import type { SortDirection, SortField, ValidationResult } from '../types/validation';

interface ResultsTableProps {
  rows: ValidationResult[];
  totalFilteredCount: number;
  hasMoreRows: boolean;
  selectedLineNumber: number | null;
  sortField: SortField;
  sortDirection: SortDirection;
  onSort: (field: SortField) => void;
  onSelectRow: (row: ValidationResult) => void;
  onShowMore: () => void;
  onShowAll: () => void;
  onResetFilters: () => void;
}

function StatusCell({ row }: { row: ValidationResult }) {
  if (!row.isValid) {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-red-700 whitespace-nowrap">
        <XCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        Invalid
      </span>
    );
  }

  if (row.validationLevel === 'valid_unrecognized_code') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-amber-800 whitespace-nowrap">
        <AlertTriangle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        Valid · Warning
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700 whitespace-nowrap">
      <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      Valid
    </span>
  );
}

function formatSummaryNote(row: ValidationResult): string {
  if (row.errors.length > 0) {
    return row.errors.length === 1
      ? row.errors[0].message
      : `${row.errors.length} issues — ${row.errors[0].message}`;
  }

  if (row.warnings.length > 0) {
    if (row.entityType === 'LLP') {
      return 'No state, year, or class encoded';
    }
    return row.warnings[0].message;
  }

  return row.industryDivision ?? 'All segments recognized';
}

function SortHeader({
  label,
  field,
  activeField,
  direction,
  onSort,
  align = 'left',
}: {
  label: string;
  field: SortField;
  activeField: SortField;
  direction: SortDirection;
  onSort: (field: SortField) => void;
  align?: 'left' | 'right';
}) {
  const isActive = activeField === field;
  const Icon = !isActive ? ArrowUpDown : direction === 'asc' ? ArrowUp : ArrowDown;

  return (
    <button
      type="button"
      onClick={() => onSort(field)}
      className={`inline-flex items-center gap-1 hover:text-slate-900 transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded ${
        isActive ? 'text-slate-900 font-semibold' : ''
      } ${align === 'right' ? 'flex-row-reverse' : ''}`}
    >
      <span>{label}</span>
      <Icon className={`w-3 h-3 shrink-0 ${isActive ? 'text-blue-700' : 'text-slate-400'}`} aria-hidden="true" />
    </button>
  );
}

export function ResultsTable({
  rows,
  totalFilteredCount,
  hasMoreRows,
  selectedLineNumber,
  sortField,
  sortDirection,
  onSort,
  onSelectRow,
  onShowMore,
  onShowAll,
  onResetFilters,
}: ResultsTableProps) {
  if (totalFilteredCount === 0) {
    return (
      <div className="px-6 py-14 text-center">
        <p className="text-sm font-medium text-slate-900">No matching results</p>
        <p className="text-xs text-slate-500 mt-1">
          Adjust your search query or active filters to see validated rows.
        </p>
        <button
          type="button"
          onClick={onResetFilters}
          className="mt-4 px-4 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors cursor-pointer"
        >
          Reset Filters
        </button>
      </div>
    );
  }

  const ariaSortFor = (field: SortField): 'ascending' | 'descending' | 'none' =>
    sortField === field ? (sortDirection === 'asc' ? 'ascending' : 'descending') : 'none';

  return (
    <div>
      <div className="overflow-x-auto print:overflow-visible">
        <table className="w-full text-left border-collapse min-w-[1080px] print:min-w-0">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50/80 text-[12px] font-medium text-slate-500">
              <th scope="col" aria-sort={ariaSortFor('line')} className="py-3 pl-5 pr-3 w-16 text-right print:pl-2">
                <SortHeader label="Line" field="line" activeField={sortField} direction={sortDirection} onSort={onSort} align="right" />
              </th>
              <th scope="col" aria-sort={ariaSortFor('identifier')} className="py-3 px-3">
                <SortHeader label="Identifier" field="identifier" activeField={sortField} direction={sortDirection} onSort={onSort} />
              </th>
              <th scope="col" aria-sort={ariaSortFor('status')} className="py-3 px-3">
                <SortHeader label="Status" field="status" activeField={sortField} direction={sortDirection} onSort={onSort} />
              </th>
              <th scope="col" aria-sort={ariaSortFor('entity')} className="py-3 px-3">
                <SortHeader label="Entity" field="entity" activeField={sortField} direction={sortDirection} onSort={onSort} />
              </th>
              <th scope="col" className="py-3 px-3">Listing</th>
              <th scope="col" aria-sort={ariaSortFor('state')} className="py-3 px-3">
                <SortHeader label="State" field="state" activeField={sortField} direction={sortDirection} onSort={onSort} />
              </th>
              <th scope="col" aria-sort={ariaSortFor('year')} className="py-3 px-3 text-right">
                <SortHeader label="Year" field="year" activeField={sortField} direction={sortDirection} onSort={onSort} align="right" />
              </th>
              <th scope="col" className="py-3 px-3">Class</th>
              <th scope="col" className="py-3 px-3">NIC</th>
              <th scope="col" className="py-3 px-3 text-right">Reg. No.</th>
              <th scope="col" className="py-3 px-3">Explanation</th>
              <th scope="col" className="py-3 pl-2 pr-4 w-10 print:hidden">
                <span className="sr-only">Details</span>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200/80 text-[13px] print:text-[11px]">
            {rows.map((row) => {
              const isSelected = selectedLineNumber === row.lineNumber;
              const isLlp = row.entityType === 'LLP';
              const companyNa = isLlp ? 'N/A' : '—';

              return (
                <tr
                  key={`${row.lineNumber}-${row.normalizedInput}`}
                  onClick={() => onSelectRow(row)}
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onSelectRow(row);
                    }
                  }}
                  aria-label={`View details for line ${row.lineNumber}, ${row.normalizedInput}`}
                  className={`cursor-pointer transition-colors focus-visible:outline-none focus-visible:bg-blue-50/60 ${
                    isSelected ? 'bg-blue-50/70' : 'hover:bg-slate-50/90'
                  }`}
                >
                  <td className="py-3 pl-5 pr-3 text-right font-mono text-xs text-slate-400 tabular-nums print:pl-2">
                    {row.lineNumber}
                  </td>

                  <td className="py-3 px-3 whitespace-nowrap">
                    <div className="font-mono text-[13px] print:text-[11px] font-medium text-slate-900 tabular-nums">
                      {row.normalizedInput}
                    </div>
                    {row.isDuplicate && row.duplicateOfLine !== null && (
                      <div className="text-[11px] text-amber-700 mt-0.5">
                        Duplicate of line {row.duplicateOfLine}
                      </div>
                    )}
                  </td>

                  <td className="py-3 px-3">
                    <StatusCell row={row} />
                  </td>

                  <td className="py-3 px-3 text-slate-700 whitespace-nowrap">
                    {row.entityType === 'COMPANY' ? 'Company' : row.entityType === 'LLP' ? 'LLP' : 'Unknown'}
                  </td>

                  <td className="py-3 px-3 text-slate-600 whitespace-nowrap">
                    {row.listingStatus ?? <span className="text-slate-400">{companyNa}</span>}
                  </td>

                  <td className="py-3 px-3 text-slate-700 whitespace-nowrap">
                    {row.state ? (
                      <span>
                        {row.state}
                        {row.stateCode && (
                          <span className="text-slate-400 font-mono text-xs ml-1.5">
                            {row.stateCode}
                          </span>
                        )}
                      </span>
                    ) : row.stateCode ? (
                      <span className="font-mono text-xs text-amber-800">{row.stateCode}</span>
                    ) : (
                      <span className="text-slate-400">{companyNa}</span>
                    )}
                  </td>

                  <td className="py-3 px-3 text-right font-mono text-slate-700 tabular-nums whitespace-nowrap">
                    {row.incorporationYear ?? <span className="text-slate-400 font-sans">{companyNa}</span>}
                  </td>

                  <td className="py-3 px-3 text-slate-700 whitespace-nowrap">
                    {row.companyTypeCode ? (
                      <span className="font-mono text-xs" title={row.companyType ?? 'Unrecognized class code'}>
                        {row.companyTypeCode}
                      </span>
                    ) : (
                      <span className="text-slate-400">{companyNa}</span>
                    )}
                  </td>

                  <td className="py-3 px-3 font-mono text-xs text-slate-700 tabular-nums whitespace-nowrap">
                    {row.industryCode ? (
                      <span title={row.industryDivision ?? 'Unmapped NIC division'}>
                        {row.industryCode}
                      </span>
                    ) : (
                      <span className="text-slate-400 font-sans">{companyNa}</span>
                    )}
                  </td>

                  <td className="py-3 px-3 text-right font-mono text-xs text-slate-700 tabular-nums whitespace-nowrap">
                    {row.registrationNumber ?? <span className="text-slate-400 font-sans">{companyNa}</span>}
                  </td>

                  <td className="py-3 px-3 max-w-[240px] print:max-w-none">
                    <p
                      className={`truncate print:whitespace-normal print:overflow-visible text-xs print:text-[10.5px] ${
                        !row.isValid
                          ? 'text-red-700'
                          : row.validationLevel === 'valid_unrecognized_code' ||
                              row.warnings.some((w) => w.code === 'LISTED_OPC_COMBINATION')
                            ? 'text-amber-800'
                            : 'text-slate-500'
                      }`}
                      title={formatSummaryNote(row)}
                    >
                      {formatSummaryNote(row)}
                    </p>
                  </td>

                  <td className="py-3 pl-2 pr-4 text-right text-slate-400 print:hidden">
                    <ChevronRight className="w-4 h-4 inline-block" aria-hidden="true" />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="px-4 py-3 sm:px-6 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-xs text-slate-500 print:hidden">
        <span className="tabular-nums">
          Showing {rows.length.toLocaleString()} of {totalFilteredCount.toLocaleString()} rows
        </span>

        {hasMoreRows && (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onShowMore}
              className="px-3 py-1.5 font-medium text-slate-700 bg-white border border-slate-200 rounded-md hover:bg-slate-50 transition-colors cursor-pointer"
            >
              Show 100 more
            </button>
            {totalFilteredCount <= 2000 && (
              <button
                type="button"
                onClick={onShowAll}
                className="px-3 py-1.5 font-medium text-blue-700 hover:text-blue-900 transition-colors cursor-pointer"
              >
                Show all ({totalFilteredCount.toLocaleString()})
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
