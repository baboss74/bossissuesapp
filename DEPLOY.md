# Deploy to GitHub + Vercel

The code is committed locally on the `main` branch in `C:\Users\bossr\bossissues\`. To get a live `bossissues.vercel.app` URL, follow these steps. Total time: ~10 minutes.

## Step 1 — Push to GitHub

In your `bossissues` GitHub repo (which you created earlier), grab the HTTPS URL. It looks like:

```
https://github.com/<your-username>/bossissues.git
```

Then in PowerShell:

```powershell
cd C:\Users\bossr\bossissues
git remote add origin https://github.com/<your-username>/bossissues.git
git push -u origin main
```

The first time you push, a browser window will open prompting you to authenticate with GitHub (or it'll ask for a Personal Access Token). Sign in with the same GitHub account that owns the repo.

If something goes wrong with the remote (typo, wrong URL), reset and retry:

```powershell
git remote remove origin
git remote add origin https://github.com/<your-username>/bossissues.git
git push -u origin main
```

## Step 2 — Connect Vercel to the repo

1. Go to https://vercel.com/new
2. If you haven't yet, sign in with the same GitHub account
3. **Import Git Repository:** find `bossissues` in the list → **Import**
4. **Project name:** `bossissues` (matches the URL we picked: `bossissues.vercel.app`)
5. **Framework Preset:** Next.js (auto-detected)
6. **Root Directory:** leave as default (root)
7. **DO NOT click Deploy yet** — first set the env vars (next step)

## Step 3 — Set environment variables in Vercel

In the same import screen, expand the **Environment Variables** section and add each of these (you can copy them from your local `C:\Users\bossr\bossissues\.env.local` file):

| Name | Value source |
|---|---|
| `SHEETS_SPREADSHEET_ID` | `10t-UdRQM1ZAFKG6IaBhGtWfvmxgYpoJ1HaP1wPVB8BE` |
| `DRIVE_PHOTOS_PARENT_FOLDER_ID` | `1nUtMyyB1AIfaIiy1IvKgDPya4BuzGS0z` |
| `GOOGLE_SERVICE_ACCOUNT_EMAIL` | `boss-issues-app@boss-issues.iam.gserviceaccount.com` |
| `GOOGLE_SERVICE_ACCOUNT_KEY` | **Open `.env.local`** and copy the value between the quotes after `GOOGLE_SERVICE_ACCOUNT_KEY=` — paste it WITH the `\n` escape sequences intact. (Vercel handles multiline values fine.) |
| `NOTIFY_IMMEDIATE_TO` | `bboss@bosscarpetone.com,brian@bosscarpetone.com` |
| `NOTIFY_DIGEST_TO` | `bboss@bosscarpetone.com,Jenine@bosscarpetone.com,mgahan@bosscarpetone.com` |
| `OFFICE_PASSWORD` | (your choice — any string, e.g. `bossfloor2026!`) |

SMTP env vars (`SMTP_HOST`, etc.) — leave empty for now. The app will skip email sending gracefully until you fill them in. Set up later (see SMTP section below).

## Step 4 — Deploy

Click **Deploy**. First build takes 2-3 minutes. When done, Vercel gives you the live URL.

**To make the URL specifically `bossissues.vercel.app`:** if Vercel auto-assigned a different subdomain, go to Project → Settings → Domains → add `bossissues.vercel.app` (it's free if available).

## Step 5 — Test it

Visit `https://bossissues.vercel.app` from your phone or any computer. The same intake form / dashboard / detail pages should work, talking to the same Google Sheet.

---

## Adding SMTP later (for the Monday digest and installer alerts)

When you're ready to enable email:

1. Pick an SMTP provider:
   - **Gmail (simplest):** create an [App Password](https://myaccount.google.com/apppasswords) for `bboss@bosscarpetone.com`, then use `smtp.gmail.com` / port 587 / your gmail address / the app password.
   - **SendGrid / Mailgun:** standard SMTP credentials, slightly better deliverability.
2. In Vercel → Project → Settings → Environment Variables, fill in:
   - `SMTP_HOST`
   - `SMTP_PORT` (587 for TLS, 465 for SSL)
   - `SMTP_USER`
   - `SMTP_PASS`
   - `SMTP_FROM` (e.g. `"Boss Issues <noreply@bosscarpetone.com>"`)
3. Redeploy (Vercel does this automatically when env vars change, or trigger via the dashboard).

## When something goes wrong

- **Build fails in Vercel:** check the build log. Most likely cause: a missing env var. Add it in Project Settings → Environment Variables → redeploy.
- **API returns 500 in production:** look at Vercel → Project → Logs → live tail. The error is usually obvious (auth failure, missing env, etc.).
- **Sheet says "permission denied":** make sure you shared the Sheet and Drive folder with `boss-issues-app@boss-issues.iam.gserviceaccount.com` as Editor / Content Manager.
