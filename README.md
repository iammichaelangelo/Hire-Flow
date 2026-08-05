# HireFlow AI

A Next.js recruitment website with a consistent sticky-note/paper design, a public resume application flow, and a private administrator candidate dashboard.

## Pages

- `/` — public resume application page
- `/login` — administrator sign-in page
- `/dashboard` — protected candidate screening dashboard

The dashboard currently contains safe fictional demo records for portfolio presentation. The existing n8n resume-screening webhook remains unchanged.

## Run locally

1. Install dependencies: `npm install`
2. Copy `.env.example` to `.env.local`
3. Add the n8n production webhook URL
4. Set the three private admin variables shown below
5. Run: `npm run dev`

```env
HIREFLOW_ADMIN_EMAIL=your-admin-email@example.com
HIREFLOW_ADMIN_PASSWORD=your-strong-password
HIREFLOW_AUTH_SECRET=a-long-random-secret-at-least-32-characters
```

Generate a strong secret with `openssl rand -base64 48`, a password manager, or another cryptographically secure generator.

## Vercel setup

In Vercel, open **Project Settings → Environment Variables** and add:

- `N8N_RESUME_WEBHOOK_URL`
- `HIREFLOW_ADMIN_EMAIL`
- `HIREFLOW_ADMIN_PASSWORD`
- `HIREFLOW_AUTH_SECRET`

Apply them to Production, Preview, and Development as needed, then redeploy.

## Dashboard security

- `/dashboard` is protected by Next.js middleware.
- Credentials are checked only on the server.
- The session is stored in an HTTP-only, same-site cookie.
- Sessions expire after eight hours.
- The password and secret must never use the `NEXT_PUBLIC_` prefix.

## n8n webhook input

The API forwards multipart form data containing:

- `name`
- `email`
- `position`
- `submittedAt`
- `resume` (PDF binary)
