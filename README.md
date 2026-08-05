# HireFlow AI

A Next.js recruitment website with a consistent sticky-note/paper design, a public resume application flow, and a private administrator dashboard connected to the real HireFlow Google Sheet.

## Pages

- `/` — public resume application page
- `/login` — administrator sign-in page
- `/dashboard` — protected live candidate dashboard

## Live dashboard data

The dashboard reads the `Daily schedule` tab from this Google Sheet:

`1SCW_DkU_CEvbjjggn4KBDpy_lj4lo0JnSI4Aahkcets`

It uses the existing columns for candidate details, AI score, recommendation, status, interview date/time, meeting link, strengths, and concerns. Fictional dashboard candidates have been removed.

For the server-side CSV connection to work, open the spreadsheet sharing settings and set:

**General access → Anyone with the link → Viewer**

The dashboard itself remains protected by the administrator login. The spreadsheet URL is not shown on the public application page.

## Run locally

1. Install dependencies: `npm install`
2. Copy `.env.example` to `.env.local`
3. Add the n8n production webhook URL
4. Set the private admin credentials
5. Run: `npm run dev`

## Vercel environment variables

Add these under **Project Settings → Environment Variables**:

- `N8N_RESUME_WEBHOOK_URL`
- `HIREFLOW_ADMIN_EMAIL`
- `HIREFLOW_ADMIN_PASSWORD`
- `HIREFLOW_AUTH_SECRET`
- `GOOGLE_SHEETS_ID` = `1SCW_DkU_CEvbjjggn4KBDpy_lj4lo0JnSI4Aahkcets`
- `GOOGLE_SHEETS_TAB` = `Daily schedule`

The spreadsheet variables have code fallbacks, but adding them in Vercel makes the connection easier to update later.

## Dashboard security

- `/dashboard` is protected by Next.js middleware.
- Credentials are checked only on the server.
- The session is stored in an HTTP-only, same-site cookie.
- Sessions expire after eight hours.
- The password and secret must never use the `NEXT_PUBLIC_` prefix.

## Candidate data refresh

The dashboard uses a no-cache server request. New or updated n8n rows appear after refreshing the dashboard page.
