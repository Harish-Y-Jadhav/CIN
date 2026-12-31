import { useCallback, useMemo, useState } from 'react';
import { SAMPLE_BATCH_INPUT } from '../data/sampleData';
import { validateBatch } from '../services/validationService';
import type {
  BatchValidationResponse,
  FilterCategory,
  SortDirection,
  SortField,
  ValidationResult,
} from '../types/validation';
import { extractIdentifiersFromFile } from '../utils/parseFile';

const PAGE_SIZE = 100;
const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB safety cap for browser-side parsing

function statusRank(row: ValidationResult): number {
  if (!row.isValid) return 0;
  if (row.validationLevel === 'valid_unrecognized_code') return 1;
  return 2;
}

export function compareValidationResults(
  a: ValidationResult,
  b: ValidationResult,
  field: SortField,
  direction: SortDirection,
): number {
  const multiplier = direction === 'asc' ? 1 : -1;

  let diff = 0;
  if (field === 'line') {
    diff = a.lineNumber - b.lineNumber;
  } else if (field === 'identifier') {
    diff = a.normalizedInput.localeCompare(b.normalizedInput);
  } else if (field === 'status') {
    diff = statusRank(a) - statusRank(b);
  } else if (field === 'entity') {
    diff = a.entityType.localeCompare(b.entityType);
  } else if (field === 'state') {
    const sa = a.state ?? a.stateCode ?? '';
    const sb = b.state ?? b.stateCode ?? '';
    if (sa === '' && sb !== '') return 1;
    if (sb === '' && sa !== '') return -1;
    diff = sa.localeCompare(sb);
  } else if (field === 'year') {
    if (a.incorporationYear === null && b.incorporationYear !== null) return 1;
    if (b.incorporationYear === null && a.incorporationYear !== null) return -1;
    diff = (a.incorporationYear ?? 0) - (b.incorporationYear ?? 0);
  }

  if (diff !== 0) return diff * multiplier;
  return a.lineNumber - b.lineNumber;
}

export function useValidation() {
  const [rawInput, setRawInput] = useState('');
  const [response, setResponse] = useState<BatchValidationResponse | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState<FilterCategory>('all');
  const [hideDuplicates, setHideDuplicates] = useState(false);
  const [selectedRow, setSelectedRow] = useState<ValidationResult | null>(null);
  const [visibleLimit, setVisibleLimit] = useState(PAGE_SIZE);
  const [inputError, setInputError] = useState<string | null>(null);
  const [runCount, setRunCount] = useState(0);
  const [feedbackMessage, setFeedbackMessage] = useState<string | null>(null);
  const [sortField, setSortField] = useState<SortField>('line');
  const [sortDirection, setSortDirection] = useState<SortDirection>('asc');

  const nonEmptyLineCount = useMemo(() => {
    if (!rawInput) return 0;
    const lines = rawInput.split(/\r\n|\r|\n/);
    let count = 0;
    for (let i = 0; i < lines.length; i += 1) {
      if (lines[i].trim().length > 0) count += 1;
    }
    return count;
  }, [rawInput]);

  const rawLineCount = useMemo(() => {
    if (!rawInput) return 0;
    return rawInput.split(/\r\n|\r|\n/).length;
  }, [rawInput]);

  const executeValidation = useCallback(
    (
      textToValidate: string,
      sourceLabel: 'manual' | 'sample' | 'file' = 'manual',
      customPrefix?: string,
    ) => {
      const trimmed = textToValidate.trim();
      if (!trimmed) {
        setInputError('Enter at least one CIN or LLPIN identifier to validate.');
        setFeedbackMessage(null);
        return false;
      }

      setInputError(null);
      setSelectedRow(null);
      setVisibleLimit(PAGE_SIZE);
      setActiveFilter('all');
      setSearchQuery('');
      setHideDuplicates(false);
      setSortField('line');
      setSortDirection('asc');

      const finishBatch = (batch: BatchValidationResponse) => {
        setResponse(batch);
        setRunCount((prev) => prev + 1);
        const prefix =
          customPrefix ??
          (sourceLabel === 'sample' ? 'Sample batch loaded & validated' : 'Validated');
        const { totalRows, validCount, invalidCount, duplicateCount } = batch.summary;
        const dupePart = duplicateCount > 0 ? `, ${duplicateCount} duplicate${duplicateCount === 1 ? '' : 's'}` : '';
        setFeedbackMessage(
          `${prefix}: ${totalRows} identifier${totalRows === 1 ? '' : 's'} (${validCount} valid, ${invalidCount} invalid${dupePart}).`,
        );
      };

      const lineEstimate = textToValidate.split(/\r\n|\r|\n/).length;
      if (lineEstimate >= 1000) {
        setIsProcessing(true);
        window.setTimeout(() => {
          const batch = validateBatch(textToValidate);
          finishBatch(batch);
          setIsProcessing(false);
        }, 20);
        return true;
      }

      const batch = validateBatch(textToValidate);
      finishBatch(batch);
      return true;
    },
    [],
  );

  const handleValidate = useCallback(() => {
    return executeValidation(rawInput, 'manual');
  }, [executeValidation, rawInput]);

  const handleLoadSample = useCallback(() => {
    setRawInput(SAMPLE_BATCH_INPUT);
    return executeValidation(SAMPLE_BATCH_INPUT, 'sample');
  }, [executeValidation]);

  const handleFileUpload = useCallback(
    async (file: File): Promise<boolean> => {
      if (!/\.(csv|txt)$/i.test(file.name)) {
        setInputError('Unsupported file type. Upload a .csv or .txt file.');
        return false;
      }

      if (file.size > MAX_FILE_SIZE_BYTES) {
        setInputError('File exceeds the 5 MB browser limit. Split it into smaller files and try again.');
        return false;
      }

      try {
        const content = await file.text();
        const extracted = extractIdentifiersFromFile(content, file.name);
        if (extracted.extractedCount === 0) {
          setInputError(`No identifiers found in "${file.name}".`);
          return false;
        }

        setRawInput(extracted.text);
        const colNote = extracted.columnUsed ? ` (column "${extracted.columnUsed}")` : '';
        return executeValidation(extracted.text, 'file', `Imported ${file.name}${colNote}`);
      } catch {
        setInputError(`Could not read "${file.name}". Please try another file or paste directly.`);
        return false;
      }
    },
    [executeValidation],
  );

  const handleClear = useCallback(() => {
    setRawInput('');
    setResponse(null);
    setSelectedRow(null);
    setInputError(null);
    setFeedbackMessage(null);
    setSearchQuery('');
    setActiveFilter('all');
    setHideDuplicates(false);
    setSortField('line');
    setSortDirection('asc');
    setVisibleLimit(PAGE_SIZE);
  }, []);

  const toggleSort = useCallback(
    (field: SortField) => {
      if (sortField === field) {
        setSortDirection((prev) => (prev === 'asc' ? 'desc' : 'asc'));
      } else {
        setSortField(field);
        setSortDirection('asc');
      }
      setVisibleLimit(PAGE_SIZE);
    },
    [sortField],
  );

  const filteredResults = useMemo(() => {
    if (!response) return [];

    const query = searchQuery.trim().toLowerCase();

    const filtered = response.results.filter((row) => {
      if (hideDuplicates && row.isDuplicate) return false;

      if (activeFilter === 'valid' && !row.isValid) return false;
      if (activeFilter === 'warnings' && (!row.isValid || row.validationLevel !== 'valid_unrecognized_code')) {
        return false;
      }
      if (activeFilter === 'invalid' && row.isValid) return false;
      if (activeFilter === 'companies' && row.entityType !== 'COMPANY') return false;
      if (activeFilter === 'llps' && row.entityType !== 'LLP') return false;

      if (!query) return true;

      const haystack = [
        row.originalInput,
        row.normalizedInput,
        row.state ?? '',
        row.stateCode ?? '',
        row.companyType ?? '',
        row.companyTypeCode ?? '',
        row.listingStatus ?? '',
        row.incorporationYear ? String(row.incorporationYear) : '',
        row.industryCode ?? '',
        row.industryDivision ?? '',
        row.registrationNumber ?? '',
        row.entityType,
        ...row.errors.map((e) => e.message),
        ...row.warnings.map((w) => w.message),
      ]
        .join(' ')
        .toLowerCase();

      return haystack.includes(query);
    });

    return [...filtered].sort((a, b) => compareValidationResults(a, b, sortField, sortDirection));
  }, [activeFilter, hideDuplicates, response, searchQuery, sortDirection, sortField]);

  const displayedResults = useMemo(
    () => filteredResults.slice(0, visibleLimit),
    [filteredResults, visibleLimit],
  );

  const showMoreRows = useCallback(() => {
    setVisibleLimit((prev) => prev + PAGE_SIZE);
  }, []);

  const showAllRows = useCallback(() => {
    setVisibleLimit(filteredResults.length);
  }, [filteredResults.length]);

  const resetFilters = useCallback(() => {
    setSearchQuery('');
    setActiveFilter('all');
    setHideDuplicates(false);
    setSortField('line');
    setSortDirection('asc');
    setVisibleLimit(PAGE_SIZE);
  }, []);

  return {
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
    hasMoreRows: filteredResults.length > displayedResults.length,
    showMoreRows,
    showAllRows,
    resetFilters,
    handleValidate,
    handleLoadSample,
    handleFileUpload,
    handleClear,
  };
}
