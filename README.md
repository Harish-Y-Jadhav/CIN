# CIN Checker

A lightweight, browser-based bulk format validator and decoder for Indian **Corporate Identity Numbers (CINs)** and **Limited Liability Partnership Identification Numbers (LLPINs)**, built as a take-home assignment for **FileSure** (`filesure.in`).

Designed for **Chartered Accountants, Company Secretaries, legal/compliance professionals, accountants, and researchers**, CIN Checker performs deterministic validation and decoding entirely inside the browser—no identifiers leave the user's device.

> **Important Scope Notice:** This tool performs **structural format validation and segment decoding only**. A structurally valid CIN or LLPIN does **not** confirm that an entity exists, is active, or has not been struck off in official Ministry of Corporate Affairs (MCA) records.

---

## Live Deployment

- **Production (Vercel):** [https://cin-checker-ten-mauve.vercel.app/](https://cin-checker-ten-mauve.vercel.app/)
- **Source Repository:** [`Harish-Y-Jadhav/CIN_CHECKER`](https://github.com/Harish-Y-Jadhav/CIN_CHECKER)

---

## Key Features

- **Bulk Validation Workbench**: Paste multiple CINs and LLPINs (one per line) into an editor with a synchronized line-number gutter and `Ctrl / Cmd + Enter` shortcut. Automatically trims whitespace, normalizes lowercase input, skips blank lines, guards against oversized lines (`> 128` characters), and handles large lists with a `5,000`-row soft warning and `10,000`-row hard cap.
- **Drag-and-Drop & Local File Upload (`.csv` / `.txt`)**: Upload or drag and drop local files up to `5 MB`. Automatically parses RFC-4180 quoted CSV fields, detects header columns matching `CIN`, `LLPIN`, `FLLPIN`, `Identifier`, `Corporate Identity`, or `ID Number`, strips UTF-8 BOMs, and falls back to column 1 when no header matches.
- **All-in-One-Pass Position Diagnostics**: Validates every segment of a 21-character CIN independently so multiple positional errors are reported together rather than stopping at the first error.
- **Honest Validation Levels**: Clearly distinguishes between:
  - `invalid_format` — Structural rule violations
  - `valid_known` — Conforms structurally and all codes match local reference tables
  - `valid_unrecognized_code` — Conforms structurally, with a warning for an unmapped state, company class, or NIC division (avoiding false rejections)
  - `valid_llpin` — Conforms to strict `AAA-1234` LLPIN format
- **Strict LLPIN Handling**: Validates `AAA-1234` (specifically flagging missing hyphens such as `AAA1234`) and keeps company-only fields (`listingStatus`, `state`, `incorporationYear`, `companyType`, `industryCode`, `registrationNumber`) strictly `null` in data and `N/A` in the UI, clipboard copy, and CSV exports.
- **Duplicate Traceability**: Preserves all non-empty rows in original input order for 1:1 spreadsheet reconciliation, marks subsequent duplicates with `Duplicate of line N`, and provides a toolbar toggle to hide duplicate rows.
- **Interactive CIN Anatomy Blueprint & Code Reference Directory**: Hover or click any segment of the sample CIN (`L 22210 MH 1995 PLC 084781`) above the fold to learn its positional rule, and search the built-in **Code Reference Directory** across all 40 state/ROC codes, 12 company classes, and 91 NIC divisions.
- **Sortable Results Table & Segment Breakdown Drawer**: Displays all 9 required output fields inline (`Line`, `Identifier`, `Status`, `Entity`, `Listing`, `State`, `Year`, `Class`, `NIC`, `Reg. No.`, `Explanation`), supports filtering (`All`, `Valid`, `Warnings`, `Invalid`, `Companies`, `LLPs`), live search across decoded fields/errors, sorting with `null` values always placed last, 100-row pagination (with `Show 100 more` and `Show all` up to 2,000 rows), and a slide-over drawer with a dark-slate 21-character visual breakdown for **both valid and invalid 21-char CINs** plus one-click copy.
- **Collapsible Batch Breakdown**: Summarizes listing status split, top states/ROCs, company classifications, top NIC divisions, and incorporation year range calculated strictly from **unique, structurally valid Company CINs** (excluding duplicates and LLPINs).
- **Compliance-Safe Exports & Print Report**:
  - **Copy Results**: Tab-separated summary including all decoded fields (`Listing`, `NIC`, `Reg No`, and duplicate/error notes).
  - **Export CSV**: RFC-4180 CSV with UTF-8 BOM and OWASP spreadsheet formula-injection neutralization (`=`, `+`, `-`, `@`, tab, CR prefixed with `'`).
  - **Export JSON**: Structured output explicitly carrying `registryVerified: false` and a scope notice.
  - **Print Report**: Landscape print stylesheet (`window.print()`) with a formal report header and scope notice. (For filtered batches over 100 rows, click **Show all** before printing to include every row.)

---

## Technologies & Libraries

| Layer | Technology | Role |
|---|---|---|
| UI Framework | React (`^19.0.1`) | Functional components and hooks-based state management |
| Language | TypeScript (`^7.0.2`) | Strict typing across validation engine, data tables, and UI |
| Build Tool | Vite (`^8.3.0`, resolved `8.4.6`) | Dev server and production bundling (`@vitejs/plugin-react`) |
| Styling | Tailwind CSS v4 (`@tailwindcss/vite`) | Utility-first styling, hairline layout system, print styles |
| Icons | `lucide-react` (`^0.546.0`) | Crisp UI affordance and semantic status icons |
| Typography | `Plus Jakarta Sans` & `JetBrains Mono` | Clean sans prose paired with tabular monospace identifiers |
| Test Runner | Node.js built-in `node:test` + `tsx` (`^4.23.18`) | Deterministic TypeScript unit testing (`esbuild@^0.28.2`) |

> **Zero Runtime Backend / AI / Database:** All parsing, validation, decoding, filtering, sorting, and exporting run deterministically in the browser. Unused workspace starter packages (`express`, `dotenv`, `@google/genai`) remain untouched in `package.json` and are not imported anywhere in `src/`.

---

## Validation & Decoding Approach

### 1. Input Parsing & Candidate Classification
1. `parseInput` splits lines across `\r\n`, `\r`, or `\n`, preserves original 1-based line numbers, skips blank lines, normalizes whitespace and casing (`.trim().toUpperCase()`), and flags lines exceeding `128` characters.
2. `classifyCandidate` checks the CIN length band (`16–26` characters, centered on `21`) **before** checking generic hyphens so malformed CINs containing stray hyphens (e.g., `U74999-MH2018PTC312456`) are properly routed as `COMPANY` candidates rather than misclassified as `LLP`.
3. Every record unconditionally sets `registryVerified: false`.

### 2. CIN Validation & 21-Character Decoding
A Corporate Identity Number (CIN) contains **21 characters** across 6 fixed segments:

| Positions | Length & Type | Field | Accepted Format / Decoding |
|---|---|---|---|
| `1` | 1 letter | Listing Status | `L` = Listed, `U` = Unlisted |
| `2–6` | 5 digits | NIC Industry Code | Numeric; first 2 digits decoded via broad NIC-2008 division lookup (plus legacy NIC-2004 divisions `34`, `40`, `67`) |
| `7–8` | 2 letters | State / ROC Jurisdiction | 37 active codes + 3 legacy codes (`OR` → `OD`, `TG` → `TS`, `UR` → `UT`) with legacy info note |
| `9–12` | 4 digits | Incorporation Year | Numeric range `1850` through the current reference year |
| `13–15` | 3 letters | Company Classification | 12 codes: `PTC`, `PLC`, `OPC`, `NPL`, `GOI`, `SGC`, `FTC`, `FLC`, `GAP`, `GAT`, `ULL`, `ULT` |
| `16–21` | 6 digits | Registration Number | 6-digit sequential ROC serial number |

- **Unrecognized Codes:** Structurally conforming codes absent from local reference tables emit warnings and mark the row `valid_unrecognized_code` rather than falsely failing format validation.
- **Listed OPC Check:** Combinations of `L` (Listed) + `OPC` (One Person Company) remain structurally valid and surface an informational compliance warning (`LISTED_OPC_COMBINATION`) highlighted in amber in the Explanation column and detail drawer.

### 3. LLPIN Validation
- Strict 8-character pattern: **`AAA-1234`** (3 uppercase letters + mandatory hyphen at position 4 + 4 digits).
- Explicitly detects missing hyphens (`AAA1234`), wrong hyphen positions, invalid prefix/suffix characters, and wrong lengths.
- Emits an informational scope warning noting that domestic LLPINs and Foreign LLPINs (`FLLPIN`) share the same visual pattern and encode no state, year, listing, industry, or classification metadata.

---

## Project Folder Structure

```text
.
├── index.html                        # Entry HTML, metadata, Google Fonts
├── metadata.json                     # App title & description
├── package.json                      # Dependencies and scripts (Vite 8 + esbuild ^0.28.2)
├── package-lock.json                 # Regenerated npm lockfile (clean peer deps)
├── tsconfig.json                     # TypeScript configuration
├── vite.config.ts                    # Vite + React + Tailwind v4 plugin config
├── README.md                         # Project documentation
├── src/
│   ├── main.tsx                      # React DOM entry point
│   ├── index.css                     # Tailwind v4 imports, theme tokens, print rules
│   ├── App.tsx                       # Page layout, hero, results flow, print header
│   ├── components/
│   │   ├── Header.tsx                # 3-zone sticky top navigation bar
│   │   ├── CinAnatomyCard.tsx        # Interactive 21-char CIN format blueprint
│   │   ├── InputPanel.tsx            # Line-numbered bulk textarea, drag-and-drop, actions
│   │   ├── SummaryCards.tsx          # 6-column KPI strip with outcome proportion bar
│   │   ├── BatchInsights.tsx         # Collapsible composition breakdown card
│   │   ├── ResultsToolbar.tsx        # Filter tabs, search, duplicate toggle, exports, print
│   │   ├── ResultsTable.tsx          # Sortable 9-field results grid with pagination
│   │   ├── ResultDetails.tsx         # Slide-over drawer with 21-char segment breakdown
│   │   ├── FormatGuide.tsx           # CIN format table, reference directory, limitations
│   │   ├── CodeReferenceLookup.tsx   # Searchable State/ROC, Class, and NIC lookup tabs
│   │   └── Footer.tsx                # Footer navigation and local-processing notice
│   ├── data/
│   │   ├── stateCodes.ts             # 40 State/ROC codes (37 active + 3 legacy)
│   │   ├── companyTypes.ts           # 12 MCA company classification codes
│   │   ├── industryCodes.ts          # 91 NIC-2008 + legacy NIC-2004 division mappings
│   │   └── sampleData.ts             # 16 mixed sample identifiers for one-click testing
│   ├── hooks/
│   │   └── useValidation.ts          # Batch state, file import, search, filter, sort, paging
│   ├── services/
│   │   └── validationService.ts      # Orchestration, classification, duplicate tracking
│   ├── types/
│   │   └── validation.ts             # Shared TypeScript contracts
│   └── utils/
│       ├── parseInput.ts             # Multiline normalization, limits, oversized-line guard
│       ├── parseFile.ts              # Local RFC-4180 CSV/TXT identifier extractor
│       ├── validateCIN.ts            # 21-char structural CIN validator
│       ├── validateLLPIN.ts          # 8-char AAA-1234 LLPIN validator
│       ├── decodeCIN.ts              # Code table decoder and warning emitter
│       ├── batchInsights.ts          # Deterministic composition aggregator
│       ├── errorMessages.ts          # Standardized error and warning messages
│       └── exportCsv.ts              # TSV copy, formula-safe CSV, and JSON exporters
└── tests/
    └── validation.test.ts            # 31 deterministic unit tests across 8 suites
```

---

## Local Setup & Commands

Requires **Node.js `>= 20.19.0`** (or `>= 22.12.0`).

```bash
# 1. Install dependencies (clean npm peer resolution, no --force needed)
npm install

# 2. Start the local dev server
npm run dev

# 3. Run unit tests
npx tsx --test tests/validation.test.ts

# 4. Run TypeScript typecheck
npm run lint

# 5. Create a production build
npm run build

# 6. Preview the production build locally
npm run preview
```

---

## Testing & Verification Results

Unit tests run via Node.js's built-in test runner (`npx tsx --test tests/validation.test.ts`) and cover 8 suites (**31/31 passing, 0 failed**):

| Suite | Tests | Coverage |
|---|---:|---|
| `parseInput` | 4 | Empty input, trimming/line numbers/blank skipping, oversized line guard, soft/hard batch limits |
| `validateCIN` | 5 | Listed/unlisted validity, heritage (`1857`) & current (`2026`) years, length rejections, multi-error single-pass reporting, pre-`1850` rejection |
| `validateLLPIN` | 3 | Valid `AAA-1234` + FLLPIN scope warning, missing hyphen guidance, invalid length/position/chars |
| `validateBatch` | 8 | All 12 company classes, legacy state codes (`OR`, `TG`, `UR`), unrecognized-code separation, LLP null honesty + `registryVerified: false`, duplicate row linkage, oversized/blank inputs, stray-hyphen CIN classification, legacy NIC-2004 division `34` + Listed OPC warning |
| `exportCsv` | 3 | OWASP formula-injection escaping, LLP `N/A` CSV columns, JSON `registryVerified: false` & notice |
| `extractIdentifiersFromFile` | 3 | TXT trimming/BOM stripping, quoted CSV header column detection, fallback to column 1 |
| `compareValidationResults` | 2 | Null years sorted last in both directions, status severity sorting |
| `computeBatchInsights` | 3 | Empty company handling, duplicate/invalid/LLP exclusion, descending state/class/NIC aggregation |

---

## Important Limitations

1. **No Live MCA Registry Verification**: Format validation and segment decoding confirm *structure only*. This tool cannot confirm whether an entity is currently registered, active, dissolved, or struck off on the official MCA portal.
2. **NIC Classification Vintage**: MCA locks a company's 5-digit NIC code to the classification active at incorporation (e.g., NIC-2004 vs. NIC-2008). Broad 2-digit divisions are displayed with a vintage caveat rather than claiming exact 5-digit sub-class precision (legacy NIC-2004 divisions `34`, `40`, and `67` are included).
3. **Newer / Sub-Jurisdiction ROC Codes**: Unconfirmed sub-jurisdiction codes emit an informational warning (`valid_unrecognized_code`) instead of being hard-rejected.
4. **LLPIN & FLLPIN Overlap**: Domestic LLPINs and Foreign LLPINs share the `AAA-1234` pattern, so metadata such as state, year, listing status, industry, and company class is intentionally never fabricated.
5. **Warnings Filter Scope**: The `Warnings` filter tab tracks structurally valid rows with unrecognized reference codes (`valid_unrecognized_code`). Informational notes such as legacy state abbreviations, Listed OPC combinations, and LLP scope notes still appear in the row Explanation column and detail drawer.
6. **Browser Print Pagination**: Printing a filtered batch larger than 100 rows prints only the currently displayed rows—click **Show all** in the table footer first (available up to `2,000` rows) to print the full filtered report.
