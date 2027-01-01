# Google AI Studio chat: CIN Checker, Phase 1

Project: FileSure take-home assignment

## My prompt

CIN CHECKER — FILESURE TAKE-HOME PROJECT  
PHASE 1: PROJECT UNDERSTANDING, REPOSITORY INTEGRATION AND ARCHITECTURE SETUP  
Act as a senior software architect, product engineer, UI/UX designer and technical lead.  
I am developing a take-home assignment for FileSure (filesure.in).  
My existing GitHub repository:  
https://github.com/Harish-Y-Jadhav/CIN_CHECKER  
I am using Google AI Studio Build mode as my AI-assisted development environment.  
Your current task is NOT to develop the complete application.  
Your task is to understand the assignment, inspect the imported repository, establish the project environment, prepare the optimal architecture, and create a clear implementation plan.  
Do not start implementing all features yet.  

### 1. UNDERSTAND THE ACTUAL PROBLEM

We need to build a professional web application called:  
CIN CHECKER  
The application allows users to paste multiple Indian Corporate Identity Numbers (CINs) and Limited Liability Partnership Identification Numbers (LLPINs), one per line.  
For each identifier, the application must determine:  
Whether it is format-valid or invalid.  
Exact validation errors.  
Whether it represents a Company or LLP.  
Listed or Unlisted status for companies.  
State or jurisdiction of registration.  
Incorporation year.  
Company classification (Public, Private, One Person Company, Government, etc.).  
Industry classification code.  
Registration number.  
The application must support bulk processing.  
Important distinction:  
A structurally valid CIN or LLPIN does not prove that the entity exists in MCA records. The initial application must clearly communicate that it performs format validation and decoding, not live MCA registry verification.  
For LLPINs, do not fabricate state, year, listing status or company type because these details cannot be reliably decoded from the LLPIN format alone.  

### 2. UNDERSTAND THE EXPECTED USERS

Design this application for:  
Chartered Accountants.  
Company Secretaries.  
Lawyers.  
Corporate compliance professionals.  
Accountants.  
Business owners.  
Students and researchers.  
The application should feel like a real financial and corporate compliance product, not a college project.  
The interface should be intuitive even for first-time users.  

### 3. OPTIMAL TECHNICAL APPROACH

Prefer a lightweight frontend-first architecture.  
Recommended stack:  
React.  
Vite.  
JavaScript.  
CSS or Tailwind CSS.  
Lucide icons.  
React hooks.  
Browser-based validation and decoding.  
Git and GitHub for version control.  
Do not introduce unnecessary technologies.  
Do not add:  
Authentication without a requirement.  
Database without a requirement.  
Paid APIs.  
Unnecessary backend services.  
Artificial AI processing for deterministic validation.  
The CIN/LLPIN validation engine should be deterministic, explainable, reusable and independently testable.  
Use a modular architecture that separates:  
User interface.  
Input parsing.  
CIN validation.  
LLPIN validation.  
CIN decoding.  
Reference data and code mappings.  
Result presentation.  
Export functionality.  
Testing.  

### 4. RESEARCH REQUIREMENTS

Before implementation, research and document:  
Official CIN structure.  
Official LLPIN structure.  
Listing indicators.  
State and jurisdiction codes.  
Company classification codes.  
Relevant industry classification conventions.  
Known exceptions and limitations.  
Prefer authoritative MCA and Government of India sources.  
Do not assume every possible code is valid merely because it matches a regular expression.  
Separate:  
Structural rules.  
Recognized code mappings.  
Unknown but structurally conforming codes.  
Registry existence verification.  
If an official rule is uncertain, explicitly document the uncertainty instead of inventing a rule.  

### 5. INSPECT THE EXISTING GITHUB REPOSITORY

Our repository already exists.  
Repository:  
https://github.com/Harish-Y-Jadhav/CIN_CHECKER  
First inspect the imported repository.  
Determine:  
Whether it is empty or contains files.  
Existing framework and configuration.  
Existing dependencies.  
Current folder structure.  
Existing GitHub synchronization status.  
Whether any files or commits need to be preserved.  
Do not overwrite existing code without inspecting it.  
Do not create a second repository.  
Do not replace the existing GitHub repository with a new one.  
Use the existing repository and its main branch unless a different branch is already established.  

### 6. PREPARE THE PROJECT ARCHITECTURE

Propose the following modular structure, adapting it to the existing repository where necessary:  

```text
cin-checker/
│
├── public/
│
├── src/
│ ├── components/
│ │ ├── Header.jsx
│ │ ├── HeroSection.jsx
│ │ ├── InputPanel.jsx
│ │ ├── SummaryCards.jsx
│ │ ├── ResultsTable.jsx
│ │ ├── ResultDetails.jsx
│ │ └── Footer.jsx
│ │
│ ├── services/
│ │ └── validationService.js
│ │
│ ├── utils/
│ │ ├── parseInput.js
│ │ ├── validateCIN.js
│ │ ├── validateLLPIN.js
│ │ ├── decodeCIN.js
│ │ └── errorMessages.js
│ │
│ ├── data/
│ │ ├── stateCodes.js
│ │ ├── companyTypes.js
│ │ └── industryCodes.js
│ │
│ ├── hooks/
│ │ └── useValidation.js
│ │
│ ├── styles/
│ │
│ ├── App.jsx
│ └── main.jsx
│
├── tests/
│
├── ai-chats/
│
├── README.md
├── .gitignore
├── package.json
└── index.html
```

Do not create empty files unnecessarily. Prepare only what is useful at this stage.  

### 7. PRODUCT DESIGN DIRECTION

The application must have a polished SaaS-style interface.  
Design inspiration:  
Professional fintech dashboards.  
Corporate compliance platforms.  
Modern B2B SaaS tools.  
Premium enterprise software.  
Visual direction:  
Clean white or very light neutral background.  
Dark navy or charcoal typography.  
Professional blue accent color.  
Subtle borders and shadows.  
Generous spacing.  
Consistent typography.  
Rounded but restrained components.  
Lucide icons.  
Clear visual hierarchy.  
Avoid:  
Excessive gradients.  
Excessive animations.  
Unnecessary decorative elements.  
Too many colors.  
Overcrowded tables.  
Generic template-like UI.  
The application must be responsive on mobile, tablet and desktop.  
Plan for the following interface:  

#### A. Header

FileSure-inspired product identity.  
CIN Checker title.  
Small explanation of the tool.  
Privacy indicator explaining browser-side processing.  

#### B. Main input panel

Large multiline textarea.  
Placeholder showing example CINs and LLPINs.  
One identifier per line.  
Sample data button.  
Clear button.  
Validate button.  
Input count.  

#### C. Summary section

Total identifiers.  
Valid.  
Invalid.  
Companies.  
LLPs.  

#### D. Results section

Identifier.  
Status.  
Entity type.  
Listing status.  
State.  
Incorporation year.  
Company classification.  
Error explanation.  
Detailed view.  

#### E. Additional features

Search and filtering.  
CSV export.  
Copy results.  
Empty state.  
Loading state where useful.  
Error state.  
Long-input handling.  
Make sure LLP results do not display fabricated company-only information.  

### 8. BULK VALIDATION DESIGN

Plan the input processing carefully.  
Expected behavior:  
Accept multiple lines.  
Trim leading and trailing spaces.  
Handle blank lines.  
Handle duplicate identifiers.  
Handle lowercase input appropriately.  
Provide exact error messages.  
Avoid crashing on extremely long input.  
Preserve original identifiers for display.  
Normalize identifiers only for validation where appropriate.  
Decide how duplicate identifiers should be presented and document the decision.  
Plan reasonable input limits and communicate them clearly.  

### 9. VALIDATION ARCHITECTURE

Create a clear distinction between:  
A. Input parsing.  
B. CIN structural validation.  
C. CIN code validation and decoding.  
D. LLPIN structural validation.  
E. Error classification.  
F. Result generation.  
Each validation result should have a consistent data structure.  
Propose a reusable result model with fields such as:  
originalInput  
normalizedInput  
entityType  
isValid  
validationLevel  
errors  
listingStatus  
state  
incorporationYear  
companyType  
industryCode  
registrationNumber  
Use null or an appropriate not-applicable value when a field cannot be decoded.  
Do not equate unknown mappings with invalid identifiers unless the official rules support that conclusion.  

### 10. TESTING STRATEGY

Prepare test cases before feature implementation.  
Include:  
Correctly structured CIN.  
Incorrect CIN length.  
Invalid first character.  
Invalid state code.  
Non-numeric industry code.  
Invalid year.  
Invalid company classification.  
Incorrect registration number format.  
Correctly structured LLPIN.  
Invalid LLPIN length.  
Invalid LLPIN characters.  
Empty input.  
Blank lines.  
Duplicate identifiers.  
Mixed CIN and LLPIN lists.  
Very large input.  
Whitespace and lowercase input.  
Clearly distinguish invalid-format cases from unknown or unverified codes.  

### 11. GITHUB AND VERSION CONTROL

This is a mandatory part of the assignment.  
Use the existing repository:  
https://github.com/Harish-Y-Jadhav/CIN_CHECKER  
GitHub should remain the source of truth for the project.  
Use Google AI Studio's supported GitHub integration.  
Requirements:  
Preserve existing commits and files.  
Use the existing repository.  
Maintain the main branch.  
Review changes before pushing.  
Use meaningful commit messages.  
Push completed milestones regularly.  
Never overwrite remote changes without reviewing differences.  
Never commit API keys or secrets.  
Keep node_modules and build output out of Git.  
Maintain a useful README.  
Preserve the ai-chats folder for the actual exported AI conversations.  
Suggested milestones:  
Project environment setup.  
Initial architecture.  
CIN validation.  
LLPIN validation.  
Decoding and reference mappings.  
UI implementation.  
Bulk processing.  
Export functionality.  
Testing and quality improvements.  
Documentation and deployment.  
Do not claim that a push or synchronization succeeded unless the GitHub integration confirms it.  

### 12. YOUR CURRENT TASK — PHASE 1 ONLY

For now, complete ONLY the following:  
Inspect the imported GitHub repository.  
Confirm the project environment.  
Identify existing files and dependencies.  
Establish or recommend the optimal folder structure.  
Explain the system architecture.  
Research the CIN and LLPIN rules using authoritative references.  
Prepare the validation and decoding strategy.  
Prepare the UI/UX design specification.  
Prepare the testing strategy.  
Prepare the milestone-based development plan.  
Identify potential technical risks and edge cases.  
If the environment is not yet imported or GitHub permissions are missing, explain exactly what I need to do in the UI.  
You may make minimal environment configuration changes if necessary, but do not implement the full application.  
Do not generate the complete frontend yet.  
Do not create a large amount of placeholder code.  
Do not deploy yet.  
Do not create another GitHub repository.  

### 13. EXPECTED RESPONSE

After inspecting the project, provide a structured report containing:  
Repository inspection.  
Current project environment.  
Recommended architecture.  
CIN format research.  
LLPIN format research.  
Validation strategy.  
UI/UX design plan.  
Testing strategy.  
GitHub workflow.  
Development roadmap.  
Risks and important decisions.  
For every important decision, explain WHY it is the optimal choice.  
Be honest about what you actually inspected, researched, changed and verified.  
Stop after completing Phase 1.  
Wait for my approval before proceeding to Phase 2: implementation of the validation engine.  

---

## AI response (Gemini Helium)

*Ran for 1m 3s · Worked for 1m 4s*

Phase 1 Report: CIN Checker (FileSure Take-Home Project)  
No application features or bulk UI code have been implemented yet. I have inspected the workspace, verified official CIN/LLPIN rules, applied minimal project metadata configuration (metadata.json and index.html), and prepared the architecture and implementation plan below.  

### 1. Repository Inspection

Local Workspace Status: This workspace is currently not a Git repository (no .git directory; git status, git remote -v, and git log returned fatal: not a git repository).  
GitHub Sync Status: https://github.com/Harish-Y-Jadhav/CIN_CHECKER is not imported into this environment yet. A web check also returned no publicly indexed repository under that exact path (it may be private, empty, or newly created).  
Existing Files: Only the default AI Studio starter template is present:  
/.env.example, /.gitignore, /bun.lock, /index.html, /metadata.json, /package.json, /tsconfig.json, /vite.config.ts  
/src/App.tsx (empty stub), /src/index.css (@import "tailwindcss";), /src/main.tsx  
Action Needed in the UI: Click the GitHub button shown above to connect this workspace to Harish-Y-Jadhav/CIN_CHECKER (keeping its existing branch, usually main). Once connected, verify that any existing commits, README.md, or ai-chats/ folder in the remote repository are preserved before pushing new work.  

### 2. Current Project Environment

Stack: React 19 (^19.0.1), Vite 8 (^8.3.0), Tailwind CSS v4 (@tailwindcss/vite@^4.3.3), Lucide React (^0.546.0), TypeScript (^7.0.2).  
Ignore Rules: .gitignore already excludes node_modules/, build/, dist/, coverage/, .DS_Store, *.log, and .env* (except .env.example).  
Unused Starter Dependencies: express, dotenv, and @google/genai exist in the starter template. We will not use them—the app remains strictly browser-based, deterministic, and offline-capable with zero backend, database, auth, or AI API calls.  
Minimal Changes Applied in Phase 1:  
Updated metadata.json with "name": "CIN Checker" and a concise description (retained existing capability metadata for platform compatibility).  
Synced `<title>`, `<meta name="description">`, og:title, and og:description in index.html.  
Baseline Check: Both npm run build and tsc --noEmit succeed cleanly on this baseline.  
Key Decision — Keep TypeScript instead of downgrading to plain JS:  
Why: The workspace is already configured for TypeScript with Vite. Strict types prevent silent mistakes such as rendering company-only fields for LLPIN records and guarantee a consistent result contract across the validation engine, UI, and tests—with zero runtime overhead.  

### 3. Recommended Architecture

A lightweight, frontend-only modular layout adapted cleanly to the existing TypeScript + Vite setup:  

```text
cin-checker/
├── public/
├── src/
│   ├── components/
│   │   ├── Header.tsx            # Brand identity, privacy & format-only notice
│   │   ├── InputPanel.tsx        # Multiline textarea, sample data, clear, validate, line count
│   │   ├── SummaryCards.tsx      # Total, Unique, Valid, Invalid, Companies, LLPs
│   │   ├── ResultsToolbar.tsx    # Search, filters (status/type/duplicates), CSV & copy actions
│   │   ├── ResultsTable.tsx      # Scannable, responsive table with N/A handling for LLPs
│   │   ├── ResultDetails.tsx     # Side drawer/panel showing segment-by-segment breakdown
│   │   └── Footer.tsx            # Disclaimers, MCA format note, data-vintage attribution
│   ├── services/
│   │   └── validationService.ts  # Orchestrates parsing, validation, decoding, duplicate flags
│   ├── utils/
│   │   ├── parseInput.ts         # Line splitting, trimming, blank-line & length guards
│   │   ├── validateCIN.ts        # Structural CIN validation (position-level errors)
│   │   ├── validateLLPIN.ts      # Structural LLPIN validation
│   │   ├── decodeCIN.ts          # Maps valid CIN segments using reference datasets
│   │   ├── exportCsv.ts          # RFC-4180 CSV export with formula-injection protection
│   │   └── errorMessages.ts      # Centralized, human-readable compliance error templates
│   ├── data/
│   │   ├── stateCodes.ts         # Active, legacy, and newer ROC state codes
│   │   ├── companyTypes.ts       # 3-letter MCA company class/ownership codes
│   │   └── industryCodes.ts      # NIC division-level (2-digit) reference lookup + vintage notes
│   ├── hooks/
│   │   └── useValidation.ts      # Manages input state, bulk run, filters, and summary metrics
│   ├── types/
│   │   └── validation.ts         # Shared interfaces & result union types
│   ├── App.tsx
│   ├── index.css
│   └── main.tsx
├── tests/                        # Pure unit tests for parser, validators, decoder, service
├── ai-chats/                     # Preserved for exported assignment conversations
├── README.md
├── .gitignore
├── package.json
└── index.html
```

Why this separation is optimal: Every validation, decoding, parsing, and export module is pure TypeScript with zero React or DOM dependency, making the core engine independently testable, reusable, and easy to audit in a code review.  

### 4. CIN Format Research

A standard Corporate Identity Number (CIN) issued by the Ministry of Corporate Affairs (MCA) is a 21-character alphanumeric string composed of 6 sequential segments (Example: U74999MH2018PTC312456):  

| Segment | Positions (1-based) | Length & Type | Meaning |
|---|---|---|---|
| Listing Status | 1 | 1 letter | L = Listed, U = Unlisted |
| Industry Code (NIC) | 2–6 | 5 digits | Primary economic activity based on National Industrial Classification (NIC) |
| State / ROC Code | 7–8 | 2 letters | State/UT Registrar of Companies (ROC) jurisdiction |
| Incorporation Year | 9–12 | 4 digits | Calendar year of incorporation |
| Company Class | 13–15 | 3 letters | Legal structure / ownership category |
| Registration Number | 16–21 | 6 digits | Sequential ROC serial number |

Recognized Reference Mappings  
Listing Status: L (Listed), U (Unlisted).  
State / ROC Codes:  
Standard/active: AN, AP, AR, AS, BR, CH, CG, DD, DL, DN, GA, GJ, HR, HP, JH, JK, KA, KL, LA, LD, MH, ML, MN, MP, MZ, NL, OD, PB, PY, RJ, SK, TN, TR, TS, UP, UT, WB.  
Legacy equivalents (must remain valid): OR → Odisha (OD), TG → Telangana (TS), UR → Uttarakhand (UT).  
Documented expansion/sub-jurisdiction codes reported in secondary sources (e.g., DC, MR, ME, UW, WR): Because authoritative consolidation across ROC notifications varies, these should be tagged as unrecognized/newer code warning rather than rejected as invalid format until verified against MCA master data.  
Company Class Codes:  
Core: PTC (Private Limited), PLC (Public Limited), OPC (One Person Company), NPL (Section 8 / Not-for-Profit).  
Government & Foreign: GOI (Central Government Company), SGC (State Government Company), FTC (Subsidiary of a Foreign Company), FLC (Financial Lease Company – Public).  
Guarantee & Unlimited Liability: GAP (General Association Public), GAT (General Association Private), ULL (Unlimited Liability Public), ULT (Unlimited Liability Private).  
Incorporation Year Bounds:  
Earliest formally registered Indian companies carrying CINs date back to the mid-19th-century Joint Stock Companies Acts (e.g., 1857 appears in registry records such as U74999RJ1857PLC000649). Using 1850 as a lower bound prevents false rejections of heritage companies while catching obvious typos (e.g., 0201, 1799), and currentYear (2026) prevents future-year errors.  
Known Exceptions, Uncertainties & Limitations  
NIC Vintage Ambiguity (NIC-2004 vs NIC-2008 vs NIC-2025): The MCA does not automatically rewrite legacy CINs when MoSPI updates NIC. The same 5-digit code can map differently across versions, and NIC-2025 moves to 6 digits in newer government systems. Therefore, we will decode the 2-digit division conservatively with a clear NIC-version note rather than claiming exact sub-class accuracy for legacy CINs.  
State Code & Status Can Change: Unlike commonly assumed, an interstate registered-office shift (Form INC-23/INC-28) issues a fresh Certificate of Incorporation and updates the CIN's state code; listing/delisting updates the 1st character; conversion (e.g., Private → Public) updates the class code.  
Format Validity ≠ Registry Existence: A structurally valid CIN may be synthetic, mistyped, or struck off. The tool never claims live MCA verification.  

### 5. LLPIN Format Research

The MCA Limited Liability Partnership Identification Number (LLPIN) follows:  
Format: AAA-1234 (8 characters total: 3 uppercase letters + mandatory hyphen - + 4 digits).  
No Embedded Metadata: LLPINs are strictly sequential tracking keys. They do not encode state, incorporation year, listing status, industry, or company class.  
Implied UI Rule: All company-only columns (listingStatus, state, incorporationYear, companyType, industryCode, registrationNumber) must be null in the data model and displayed as N/A (with a concise tooltip/note explaining why).  
Edge Case / Uncertainty — FLLPIN: Foreign Limited Liability Partnership Identification Numbers share the exact s  

---

*The exported text ends here, partway through section 5.*
