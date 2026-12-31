# CIN Checker

A browser-based bulk format validator and decoder for Indian **Corporate Identity Numbers (CINs)** and **Limited Liability Partnership Identification Numbers (LLPINs)**, built for Chartered Accountants, Company Secretaries, legal/compliance professionals, and researchers.

> **Important Scope Notice:** This tool performs **deterministic format validation and segment decoding only**. A structurally valid CIN or LLPIN does **not** prove the entity exists or is active in live Ministry of Corporate Affairs (MCA) records. All processing happens locally inside your browser—no data leaves your device.

## Features

- **Bulk Validation**: Paste multiple CINs and LLPINs (one per line). Automatically trims whitespace, normalizes lowercase input, skips blank lines, guards against oversized lines (`> 128` chars), and warns/caps very large batches (`5,000` soft warning, `10,000` hard cap).
- **Position-Level CIN Diagnostics**: Validates every segment of the 21-character CIN independently (`Listing`, `NIC Code`, `State/ROC`, `Year`, `Company Class`, `Registration Number`) so all errors appear in one pass.
- **Honest Code Separation**: Clearly separates:
  - `invalid_format` — Structural rule violations
  - `valid_known` — Conforms structurally and all codes match recognized tables
  - `valid_unrecognized_code` — Conforms structurally, with a warning for an unmapped state, company class, or NIC division (not falsely rejected)
  - `valid_llpin` — Conforms to strict `AAA-1234` format
- **Strict LLPIN Handling**: Validates `AAA-1234` (including flagging missing hyphens) without fabricating state, incorporation year, listing status, industry, or company type (`N/A` in UI and CSV exports).
- **Duplicate Traceability**: Preserves every non-empty row in original order, marks subsequent duplicates with their first matching line number, and offers a toolbar toggle to hide duplicates.
- **Drag-and-Drop & File Upload (.csv / .txt)**: Drag and drop or browse for a plain text or CSV file (processed locally, up to 5 MB). Automatically detects `CIN`/`LLPIN`/`Identifier` header columns or falls back to column 1.
- **Search, Filter, Sort & Segment Drawer**: Filter by status or entity type, sort by line, identifier, status, entity, state, or year, search across decoded fields/errors, and click any row (valid or invalid 21-char CIN) to inspect or copy the identifier and view its color-coded segment breakdown.
- **Batch Breakdown & Reference Lookup**: Expandable batch composition summary (listing split, top states/ROCs, company classes, NIC divisions, and incorporation year range) computed strictly from unique valid company CINs, plus a searchable code reference directory for State/ROC codes, company classes, and NIC divisions (including legacy NIC-2004 divisions `34`, `40`, and `67`).
- **Safe Export, Copy & Printable Report**: One-click tab-separated clipboard copy, RFC-4180 CSV export with UTF-8 BOM and OWASP spreadsheet formula-injection protection, structured JSON export (`registryVerified: false`), and a landscape print-ready compliance report (`window.print()`).

## Architecture

```text
src/
├── components/      # Header, InputPanel, SummaryCards, BatchInsights, ResultsToolbar, ResultsTable, ResultDetails, FormatGuide, CodeReferenceLookup, Footer
├── data/            # stateCodes, companyTypes, industryCodes, sampleData
├── hooks/           # useValidation (state, filters, sorting, pagination)
├── services/        # validationService (batch orchestration, duplicate tracking, summary)
├── types/           # validation.ts (strict TypeScript result contracts)
└── utils/           # parseInput, parseFile, validateCIN, validateLLPIN, decodeCIN, batchInsights, errorMessages, exportCsv
tests/
└── validation.test.ts
```

## Identifier Format Summary

### CIN (21 characters)
| Positions | Type | Meaning |
|---|---|---|
| `1` | 1 letter | Listing status (`L` = Listed, `U` = Unlisted) |
| `2–6` | 5 digits | NIC industry code (broad 2-digit division decoded via NIC-2008) |
| `7–8` | 2 letters | State / ROC jurisdiction code (includes legacy `OR`, `TG`, `UR`) |
| `9–12` | 4 digits | Incorporation year (`1850`–present) |
| `13–15` | 3 letters | Company class (`PTC`, `PLC`, `OPC`, `NPL`, `GOI`, `SGC`, `FTC`, `FLC`, `GAP`, `GAT`, `ULL`, `ULT`) |
| `16–21` | 6 digits | ROC registration serial number |

### LLPIN (8 characters)
- Format: **`AAA-1234`** (3 uppercase letters + mandatory hyphen + 4 digits).
- Does **not** encode state, incorporation year, listing status, industry, or company type.
- Foreign LLPINs (`FLLPIN`) share the same visual format.

## Known Limitations

- **No Live MCA Lookup**: Does not verify active/strike-off status, director details, or registered office shifts.
- **NIC Vintage Ambiguity**: MCA locks a company's NIC code to the classification active at incorporation (`NIC-2004`, `NIC-2008`, etc.). Broad 2-digit divisions are shown with an explicit caveat.
- **Newer ROC Codes**: Unconfirmed sub-jurisdiction codes trigger an informational warning rather than a hard rejection.

## Local Development & Tests

```bash
npm install
npm run dev        # Start Vite dev server
npm run lint       # Run TypeScript check (tsc --noEmit)
npm run build      # Production build
npx tsx --test tests/validation.test.ts  # Run 31 deterministic unit tests
```
