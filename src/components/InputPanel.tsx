import { useRef, useState, type ChangeEvent, type DragEvent, type KeyboardEvent } from 'react';
import { AlertCircle, CheckCircle2, FileText, Trash2, Upload } from 'lucide-react';
import { HARD_BATCH_LIMIT, SOFT_BATCH_LIMIT } from '../utils/parseInput';

interface InputPanelProps {
  rawInput: string;
  nonEmptyLineCount: number;
  rawLineCount: number;
  inputError: string | null;
  feedbackMessage: string | null;
  isProcessing: boolean;
  onChange: (value: string) => void;
  onValidate: () => void;
  onLoadSample: () => void;
  onUploadFile: (file: File) => void;
  onClear: () => void;
}

const PLACEHOLDER_TEXT = [
  'Paste one CIN or LLPIN per line, or drag & drop a .csv / .txt file here:',
  '',
  'L22210MH1995PLC084781',
  'U62011KA2021PTC148290',
  'AAA-1234',
  'ABB-0492',
].join('\n');

export function InputPanel({
  rawInput,
  nonEmptyLineCount,
  rawLineCount,
  inputError,
  feedbackMessage,
  isProcessing,
  onChange,
  onValidate,
  onLoadSample,
  onUploadFile,
  onClear,
}: InputPanelProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const dragDepthRef = useRef(0);
  const [isDragging, setIsDragging] = useState(false);

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if ((event.metaKey || event.ctrlKey) && event.key === 'Enter') {
      event.preventDefault();
      onValidate();
    }
  };

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      onUploadFile(file);
    }
    event.target.value = '';
  };

  const handleDragEnter = (event: DragEvent<HTMLElement>) => {
    if (!event.dataTransfer.types.includes('Files')) return;
    event.preventDefault();
    event.stopPropagation();
    dragDepthRef.current += 1;
    setIsDragging(true);
  };

  const handleDragOver = (event: DragEvent<HTMLElement>) => {
    if (!event.dataTransfer.types.includes('Files')) return;
    event.preventDefault();
    event.stopPropagation();
    event.dataTransfer.dropEffect = 'copy';
  };

  const handleDragLeave = (event: DragEvent<HTMLElement>) => {
    if (!event.dataTransfer.types.includes('Files')) return;
    event.preventDefault();
    event.stopPropagation();
    dragDepthRef.current = Math.max(0, dragDepthRef.current - 1);
    if (dragDepthRef.current === 0) {
      setIsDragging(false);
    }
  };

  const handleDrop = (event: DragEvent<HTMLElement>) => {
    event.preventDefault();
    event.stopPropagation();
    dragDepthRef.current = 0;
    setIsDragging(false);

    const file = event.dataTransfer.files?.[0];
    if (file) {
      onUploadFile(file);
    }
  };

  const isApproachingLimit = nonEmptyLineCount > SOFT_BATCH_LIMIT;
  const isOverHardLimit = nonEmptyLineCount > HARD_BATCH_LIMIT;

  return (
    <section
      id="validator"
      aria-label="Identifier input panel"
      onDragEnter={handleDragEnter}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className={`relative bg-white border rounded-xl overflow-hidden scroll-mt-20 transition-colors print:hidden ${
        isDragging ? 'border-blue-600 ring-2 ring-blue-600/20' : 'border-slate-200'
      }`}
    >
      {isDragging && (
        <div
          aria-hidden="true"
          className="absolute inset-0 z-20 bg-blue-50/95 flex flex-col items-center justify-center gap-2 pointer-events-none"
        >
          <Upload className="w-7 h-7 text-blue-700" />
          <p className="text-sm font-semibold text-blue-900">
            Drop your .csv or .txt file to validate
          </p>
          <p className="text-xs text-blue-700">
            Processed locally in your browser · Max 5 MB
          </p>
        </div>
      )}

      <div className="px-5 py-4 sm:px-6 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <label
            htmlFor="identifier-textarea"
            className="text-sm font-semibold text-slate-900 block"
          >
            Enter CIN or LLPIN identifiers
          </label>
          <p className="text-xs text-slate-500 mt-0.5">
            One identifier per line, or drag &amp; drop / upload a .csv or .txt file. Whitespace and casing are normalized automatically.
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs text-slate-600 tabular-nums shrink-0">
          <span className="font-mono font-medium text-slate-900">{nonEmptyLineCount.toLocaleString()}</span>
          <span>identifiers</span>
          {rawLineCount > nonEmptyLineCount && (
            <>
              <span aria-hidden="true" className="text-slate-300">·</span>
              <span className="text-slate-500">
                {(rawLineCount - nonEmptyLineCount).toLocaleString()} blank
              </span>
            </>
          )}
        </div>
      </div>

      <div className="p-4 sm:p-6">
        <textarea
          id="identifier-textarea"
          value={rawInput}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={handleKeyDown}
          rows={9}
          spellCheck={false}
          autoComplete="off"
          autoCapitalize="characters"
          placeholder={PLACEHOLDER_TEXT}
          className="w-full font-mono text-[13px] leading-6 text-slate-900 placeholder:text-slate-400 bg-slate-50/70 border border-slate-200 rounded-lg px-4 py-3 resize-y focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600 transition-colors"
        />

        <input
          ref={fileInputRef}
          type="file"
          accept=".csv,.txt,text/csv,text/plain"
          onChange={handleFileChange}
          className="hidden"
          aria-hidden="true"
          tabIndex={-1}
        />

        {inputError && (
          <div role="alert" className="mt-3 flex items-center gap-2 text-sm text-red-700">
            <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{inputError}</span>
          </div>
        )}

        {!inputError && feedbackMessage && (
          <div role="status" aria-live="polite" className="mt-3 flex items-center gap-2 text-xs text-emerald-800">
            <CheckCircle2 className="w-3.5 h-3.5 shrink-0 text-emerald-700" aria-hidden="true" />
            <span>{feedbackMessage}</span>
          </div>
        )}

        {isOverHardLimit ? (
          <div role="alert" className="mt-3 flex items-center gap-2 text-sm text-amber-800">
            <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>
              Batch exceeds the {HARD_BATCH_LIMIT.toLocaleString()}-identifier limit. Only the first{' '}
              {HARD_BATCH_LIMIT.toLocaleString()} non-empty lines will be validated—split larger files into batches.
            </span>
          </div>
        ) : isApproachingLimit ? (
          <div className="mt-3 flex items-center gap-2 text-sm text-amber-800">
            <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>
              Large batch ({nonEmptyLineCount.toLocaleString()} lines). Processing runs locally and may take a moment.
            </span>
          </div>
        ) : null}

        <div className="mt-4 flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="flex items-center flex-wrap gap-2">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
            >
              <Upload className="w-4 h-4 text-slate-500" aria-hidden="true" />
              Upload CSV / TXT
            </button>

            <button
              type="button"
              onClick={onLoadSample}
              className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
            >
              <FileText className="w-4 h-4 text-slate-500" aria-hidden="true" />
              Load Sample Data
            </button>

            <button
              type="button"
              onClick={onClear}
              disabled={!rawInput && !inputError && !feedbackMessage}
              className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-sm font-medium text-slate-600 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 hover:text-slate-900 disabled:opacity-40 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
            >
              <Trash2 className="w-4 h-4 text-slate-500" aria-hidden="true" />
              Clear
            </button>
          </div>

          <div className="flex items-center gap-4 justify-end">
            <span className="hidden xl:inline text-xs text-slate-400">
              Press Ctrl / Cmd + Enter to validate
            </span>
            <button
              type="button"
              onClick={onValidate}
              disabled={isProcessing}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 active:bg-blue-900 disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
            >
              <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
              {isProcessing ? 'Validating…' : 'Validate Identifiers'}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
