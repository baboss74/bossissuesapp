# Boss Issues

Vendor claims and internal job issues for Boss Carpet One / Boss Commercial Flooring.

## What this is

A PWA for tracking every kind of job issue — vendor claims (defective material, BG, returns), internal workmanship callbacks, missing materials, customer complaints — in one place. Field reports from installers, intake from inspectors, accounting reconciliation by Michelle, all on the same backend.

Replaces a loose QFloors-based tracking system that had things falling through the cracks.

## Architecture

- **Frontend:** Next.js 16 (App Router), TypeScript, Tailwind 4, PWA
- **Backend:** Next.js API routes on Vercel free tier
- **Data store:** Google Sheets (Michelle stays in a familiar surface for accounting reconciliation)
- **Photos:** Google Drive folder per issue
- **Auth:** Unique URL per installer for field reporting; simple shared password for office users
- **Notifications:** Immediate email for installer field reports; weekly Monday digest for overdue items

This is a separate codebase from the team's TimeCards app — same architectural style, but no shared code.

See `CLAUDE.md` for the full domain model and product decisions.

## Setup

1. `npm install`
2. Copy `.env.local.example` to `.env.local` and fill in:
   - `SHEETS_SPREADSHEET_ID` — the Google Sheet that backs the app
   - `GOOGLE_SERVICE_ACCOUNT_EMAIL` + `GOOGLE_SERVICE_ACCOUNT_KEY` — from a service account JSON key
   - `DRIVE_PHOTOS_PARENT_FOLDER_ID` — parent Drive folder for per-issue photo subfolders
   - SMTP credentials for outbound email
3. `npm run dev` — opens at http://localhost:3000

## Deploy

GitHub → Vercel integration. Push to `main` deploys to production. Configure the same env vars in Vercel project settings.

Production URL: `bossissuesapp.vercel.app`
