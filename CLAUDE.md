@AGENTS.md

# Boss Issues App

Standalone PWA for tracking vendor claims and internal job issues at Boss Carpet One / Boss Commercial Flooring (Dixon, IL, with branches in Freeport and Peoria).

Replaces loose tracking that previously happened in QFloors and a Google Sheet. Architecturally similar to the team's TimeCards app (separate project) but a completely separate codebase — do not couple them.

## Stack

- Next.js 16 (App Router) — see AGENTS.md about API changes from prior versions
- TypeScript, Tailwind 4
- Google Sheets API (backend data store, via service account)
- Google Drive API (photo storage, folder per issue)
- Deploy: Vercel free tier → bossissuesapp.vercel.app
- Auth: unique URL per installer for field reporting; simple password for office users

## Domain model

Single entity: **Issue**. Type drives the workflow:

- `Standard` — vendor defective material / install issue / damage / customer complaint → file with vendor, wait for credit
- `BG` (Beautiful Guarantee) — vendor warranty, replaces flooring for any customer reason → 2 parallel credit streams (Labor from CCA, Materials from manufacturer)
- `Return` — wrong color, shipping damage, ordered wrong → RA, return ship, credit
- `Internal-Workmanship` — installer redo, no vendor involved
- `Internal-MissingMaterial` — forgot to order, need to complete
- `Customer-Callback` — non-defect complaint, may flip to another type
- `Other` — catch-all

## Locations

DX (Dixon, main), FR (Freeport), PO (Peoria), CO (Commercial project).

## Roles

- **Ben** (owner) — full access, on Monday digest, on immediate-alert for installer reports
- **Brian** — operations/logistics; on immediate-alert for installer reports
- **Jenine** — sales/ops manager, customer comms; on Monday digest
- **Michelle** — accountant; on Monday digest; accounting view stays in Sheets
- **Bill** — commercial manager
- **Javier / Kurt** — Freeport (location mgr / warehouse mgr)
- **Jack** — Peoria (Ben's son)
- **Installers** — field-only access via unique URL; can report end-of-job issues

## Notifications

- **Immediate** (email): installer field reports → Ben + Brian, within minutes
- **Weekly Monday digest** (email) → Ben + Jenine + Michelle:
  - customers in resolution > 7 days
  - vendor credits > 30 days overdue (Labor and Materials tracked independently for BG)

## Photo handling

Drive folder per issue, auto-created on first save. Anyone can upload (installer, Brian, salesperson, etc.). Folder is sharable to vendors in 2 clicks.

## Key product decisions (don't re-litigate without checking with Ben)

- Status is **manual** (dropdown), not auto-derived. A Mohawk-only BG without a Labor credit shouldn't get stuck "open" because the Labor column is blank.
- Dropdown sources (Vendors, Claim Types, People, Statuses, Locations) all live in editable config tabs/tables. Adding new options = one-row edit; no code changes.
- Claim Type behavior is driven by a **Category** column, not the type name. Adding a new type with an existing Category (e.g., "Vendor – Off-Spec" with Category=Standard) inherits all Standard workflow.
- Customer name typed freely — no customer list dropdown.
