import { useRef } from 'react';
import { Info, ShieldCheck } from 'lucide-react';
import { BatchInsights } from './components/BatchInsights';
import { Footer } from './components/Footer';
import { FormatGuide } from './components/FormatGuide';
import { Header } from './components/Header';
import { InputPanel } from './components/InputPanel';
import { ResultDetails } from './components/ResultDetails';
import { ResultsTable } from './components/ResultsTable';
import { ResultsToolbar } from './components/ResultsToolbar';
import { SummaryCards } from './components/SummaryCards';
import { useValidation } from './hooks/useValidation';

export default function App() {
  const resultsSectionRef = useRef<HTMLDivElement | null>(null);

  const {
    rawInput,
    setRawInput,
    nonEmptyLineCount,
    rawLineCount,
    response,
    isProcessing,
    inputError,
    setInputError,
    runCount,
    feedbackMessage,
    setFeedbackMessage,
    searchQuery,
    setSearchQuery,
    activeFilter,
    setActiveFilter,
    hideDuplicates,
    setHideDuplicates,
    sortField,
    sortDirection,
    toggleSort,
    selectedRow,
    setSelectedRow,
    filteredResults,
    displayedResults,
    hasMoreRows,
    showMoreRows,
    showAllRows,
    resetFilters,
    handleValidate,
    handleLoadSample,
    handleFileUpload,
    handleClear,
  } = useValidation();

  const scrollToResults = () => {
    window.requestAnimationFrame(() => {
      resultsSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  };

  const handleInputChange = (value: string) => {
    setRawInput(value);
    if (inputError && value.trim().length > 0) {
      setInputError(null);
    }
    if (feedbackMessage) {
      setFeedbackMessage(null);
    }
  };

  const onValidateClick = () => {
    const didStart = handleValidate();
    if (didStart) {
      scrollToResults();
    }
  };

  const onLoadSampleClick = () => {
    const didStart = handleLoadSample();
    if (didStart) {
      scrollToResults();
    }
  };

  const onUploadFileSelect = async (file: File) => {
    const didStart = await handleFileUpload(file);
    if (didStart) {
      scrollToResults();
    }
  };

  const formattedTimestamp = response
    ? new Date(response.processedAt).toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      })
    : null;

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 print:bg-white">
      <Header onLoadSample={onLoadSampleClick} />

      <main className="flex-1 w-full max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-8 print:max-w-none print:px-0 print:py-0 print:space-y-4">
        {/* Print-only formal compliance report header */}
        {response && (
          <div className="hidden print:block border-b border-slate-300 pb-3 mb-2">
            <div className="flex items-baseline justify-between gap-4">
              <h1 className="text-lg font-bold text-slate-900">
                CIN Checker — Format Validation Report
              </h1>
              <span className="text-xs text-slate-600 tabular-nums">
                Generated {new Date(response.processedAt).toLocaleString()}
              </span>
            </div>
            <p className="text-[11px] text-slate-600 mt-1">
              Scope notice: Structural format validation and segment decoding only — does not verify live MCA registry existence or active compliance status. Showing {displayedResults.length.toLocaleString()} of {filteredResults.length.toLocaleString()} filtered rows ({response.summary.totalRows.toLocaleString()} total in batch).
            </p>
          </div>
        )}

        {/* Intro */}
        <section className="max-w-3xl print:hidden">
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 [text-wrap:balance]">
            Validate &amp; decode Indian CIN and LLPIN numbers in bulk
          </h1>
          <p className="text-sm sm:text-[15px] text-slate-600 mt-2 leading-6">
            Paste Corporate Identity Numbers (CINs) and Limited Liability Partnership Identification Numbers (LLPINs) to verify structural formatting, inspect position-level errors, and decode embedded MCA metadata instantly.
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-500">
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-slate-400 shrink-0" aria-hidden="true" />
              Processed locally in your browser
            </span>
            <span aria-hidden="true" className="hidden sm:inline text-slate-300">·</span>
            <span className="inline-flex items-center gap-1.5">
              <Info className="w-3.5 h-3.5 text-slate-400 shrink-0" aria-hidden="true" />
              Format validation &amp; decoding only — does not verify live MCA registry existence
            </span>
          </div>
        </section>

        {/* Input Panel */}
        <InputPanel
          rawInput={rawInput}
          nonEmptyLineCount={nonEmptyLineCount}
          rawLineCount={rawLineCount}
          inputError={inputError}
          feedbackMessage={feedbackMessage}
          isProcessing={isProcessing}
          onChange={handleInputChange}
          onValidate={onValidateClick}
          onLoadSample={onLoadSampleClick}
          onUploadFile={onUploadFileSelect}
          onClear={handleClear}
        />

        {/* Processing / Empty / Results */}
        <div ref={resultsSectionRef} className="scroll-mt-20">
          {isProcessing ? (
            <section
              aria-live="polite"
              className="bg-white border border-slate-200 rounded-xl px-6 py-14 text-center"
            >
              <p className="text-sm font-medium text-slate-900">Validating identifiers…</p>
              <p className="text-xs text-slate-500 mt-1">
                Parsing and decoding your batch locally in the browser.
              </p>
            </section>
          ) : response ? (
            <div className="space-y-6 print:space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 print:hidden">
                <span className="font-medium text-slate-700">Validation Results</span>
                <span className="tabular-nums">
                  Run #{runCount}
                  {formattedTimestamp ? ` · Updated at ${formattedTimestamp}` : ''}
                </span>
              </div>

              {response.isOverHardLimit && (
                <div
                  role="alert"
                  className="px-4 py-3 text-sm text-amber-900 bg-amber-50 border border-amber-200 rounded-xl"
                >
                  Input exceeded {response.hardLimit.toLocaleString()} non-empty identifiers. Showing validation results for the first{' '}
                  {response.hardLimit.toLocaleString()} entries.
                </div>
              )}

              <SummaryCards summary={response.summary} />

              <BatchInsights results={response.results} />

              <section
                aria-label="Validation results"
                className="bg-white border border-slate-200 rounded-xl overflow-hidden print:rounded-none print:border-slate-300"
              >
                <ResultsToolbar
                  summary={response.summary}
                  filteredRows={filteredResults}
                  searchQuery={searchQuery}
                  onSearchChange={setSearchQuery}
                  activeFilter={activeFilter}
                  onFilterChange={setActiveFilter}
                  hideDuplicates={hideDuplicates}
                  onToggleHideDuplicates={() => setHideDuplicates((prev) => !prev)}
                />

                <ResultsTable
                  rows={displayedResults}
                  totalFilteredCount={filteredResults.length}
                  hasMoreRows={hasMoreRows}
                  selectedLineNumber={selectedRow?.lineNumber ?? null}
                  sortField={sortField}
                  sortDirection={sortDirection}
                  onSort={toggleSort}
                  onSelectRow={setSelectedRow}
                  onShowMore={showMoreRows}
                  onShowAll={showAllRows}
                  onResetFilters={resetFilters}
                />
              </section>
            </div>
          ) : (
            <section className="bg-white border border-slate-200 rounded-xl px-6 py-12 text-center print:hidden">
              <h2 className="text-sm font-semibold text-slate-900">Ready to validate your list</h2>
              <p className="text-sm text-slate-500 mt-1 max-w-md mx-auto leading-6">
                Paste one or more CINs or LLPINs above and select <strong className="font-medium text-slate-700">Validate Identifiers</strong> to view decoded details, duplicate flags, and position-level errors.
              </p>
              <button
                type="button"
                onClick={onLoadSampleClick}
                className="mt-4 px-4 py-2 text-sm font-medium text-blue-700 hover:text-blue-900 transition-colors cursor-pointer"
              >
                Load sample mixed batch
              </button>
            </section>
          )}
        </div>

        <div className="pt-4 print:hidden">
          <FormatGuide />
        </div>
      </main>

      <div className="print:hidden">
        <Footer />
      </div>

      <div className="print:hidden">
        <ResultDetails row={selectedRow} onClose={() => setSelectedRow(null)} />
      </div>
    </div>
  );
}
