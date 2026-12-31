import { useEffect, useRef, useState } from 'react';
import { Check, Copy, Download, FileJson, Printer, Search, X } from 'lucide-react';
import type { FilterCategory, ValidationResult, ValidationSummary } from '../types/validation';
import { buildPlainTextSummary, downloadCsvFile, downloadJsonFile } from '../utils/exportCsv';

interface ResultsToolbarProps {
  summary: ValidationSummary;
  filteredRows: ValidationResult[];
  searchQuery: string;
  onSearchChange: (value: string) => void;
  activeFilter: FilterCategory;
  onFilterChange: (filter: FilterCategory) => void;
  hideDuplicates: boolean;
  onToggleHideDuplicates: () => void;
}

export function ResultsToolbar({
  summary,
  filteredRows,
  searchQuery,
  onSearchChange,
  activeFilter,
  onFilterChange,
  hideDuplicates,
  onToggleHideDuplicates,
}: ResultsToolbarProps) {
  const [copied, setCopied] = useState(false);
  const [exported, setExported] = useState(false);
  const [jsonExported, setJsonExported] = useState(false);
  const timerRef = useRef<number | null>(null);
  const exportTimerRef = useRef<number | null>(null);
  const jsonTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
      if (exportTimerRef.current !== null) window.clearTimeout(exportTimerRef.current);
      if (jsonTimerRef.current !== null) window.clearTimeout(jsonTimerRef.current);
    };
  }, []);

  const filters: { id: FilterCategory; label: string; count: number }[] = [
    { id: 'all', label: 'All', count: summary.totalRows },
    { id: 'valid', label: 'Valid', count: summary.validCount },
    { id: 'warnings', label: 'Warnings', count: summary.validWarningCount },
    { id: 'invalid', label: 'Invalid', count: summary.invalidCount },
    { id: 'companies', label: 'Companies', count: summary.companyCount },
    { id: 'llps', label: 'LLPs', count: summary.llpCount },
  ];

  const handleCopy = async () => {
    const text = buildPlainTextSummary(filteredRows);
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const helper = document.createElement('textarea');
      helper.value = text;
      helper.setAttribute('readonly', '');
      helper.style.position = 'fixed';
      helper.style.opacity = '0';
      document.body.appendChild(helper);
      helper.select();
      document.execCommand('copy');
      document.body.removeChild(helper);
    }

    setCopied(true);
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }
    timerRef.current = window.setTimeout(() => setCopied(false), 1800);
  };

  const handleExportCsv = () => {
    const dateStamp = new Date().toISOString().slice(0, 10);
    downloadCsvFile(filteredRows, `cin-checker-results-${dateStamp}.csv`);
    setExported(true);
    if (exportTimerRef.current !== null) {
      window.clearTimeout(exportTimerRef.current);
    }
    exportTimerRef.current = window.setTimeout(() => setExported(false), 2000);
  };

  const handleExportJson = () => {
    const dateStamp = new Date().toISOString().slice(0, 10);
    downloadJsonFile(filteredRows, `cin-checker-results-${dateStamp}.json`);
    setJsonExported(true);
    if (jsonTimerRef.current !== null) {
      window.clearTimeout(jsonTimerRef.current);
    }
    jsonTimerRef.current = window.setTimeout(() => setJsonExported(false), 2000);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="px-4 py-4 sm:px-6 border-b border-slate-200 flex flex-col gap-3 print:hidden">
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
        <div
          role="tablist"
          aria-label="Filter validation results"
          className="inline-flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg w-fit max-w-full"
        >
          {filters.map((filter) => {
            const isActive = activeFilter === filter.id;
            return (
              <button
                key={filter.id}
                role="tab"
                type="button"
                aria-selected={isActive}
                onClick={() => onFilterChange(filter.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                  isActive
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {filter.label}
                <span className={`ml-1.5 font-mono tabular-nums ${isActive ? 'text-slate-500' : 'text-slate-400'}`}>
                  {filter.count}
                </span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center flex-wrap gap-2">
          <button
            type="button"
            onClick={handleCopy}
            disabled={filteredRows.length === 0}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 hover:text-slate-900 disabled:opacity-40 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-700" aria-hidden="true" />
                Copied {filteredRows.length} rows
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5 text-slate-500" aria-hidden="true" />
                Copy Results
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleExportCsv}
            disabled={filteredRows.length === 0}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 hover:text-slate-900 disabled:opacity-40 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
          >
            {exported ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-700" aria-hidden="true" />
                Exported {filteredRows.length} rows
              </>
            ) : (
              <>
                <Download className="w-3.5 h-3.5 text-slate-500" aria-hidden="true" />
                Export CSV
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleExportJson}
            disabled={filteredRows.length === 0}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 hover:text-slate-900 disabled:opacity-40 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
          >
            {jsonExported ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-700" aria-hidden="true" />
                Exported JSON
              </>
            ) : (
              <>
                <FileJson className="w-3.5 h-3.5 text-slate-500" aria-hidden="true" />
                Export JSON
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handlePrint}
            disabled={filteredRows.length === 0}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 hover:text-slate-900 disabled:opacity-40 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
          >
            <Printer className="w-3.5 h-3.5 text-slate-500" aria-hidden="true" />
            Print Report
          </button>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search
            className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search identifier, state, year, class, or error…"
            aria-label="Search validation results"
            className="w-full pl-9 pr-8 py-2 text-sm text-slate-900 placeholder:text-slate-400 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              aria-label="Clear search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-600 cursor-pointer select-none whitespace-nowrap">
          <input
            type="checkbox"
            checked={hideDuplicates}
            onChange={onToggleHideDuplicates}
            className="w-4 h-4 rounded border-slate-300 text-blue-700 focus:ring-blue-600 cursor-pointer"
          />
          Hide duplicates
          {summary.duplicateCount > 0 && (
            <span className="font-mono tabular-nums text-slate-400">({summary.duplicateCount})</span>
          )}
        </label>
      </div>
    </div>
  );
}
