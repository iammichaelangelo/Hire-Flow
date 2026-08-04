# HireFlow AI

A separate Next.js resume-upload website designed to match the visual style of the Acuña Digital Solutions portfolio.

## Run locally

1. Install dependencies: `npm install`
2. Copy `.env.example` to `.env.local`
3. Add your n8n production webhook URL
4. Run: `npm run dev`

## n8n webhook input

The API forwards multipart form data containing:
- `name`
- `email`
- `position`
- `submittedAt`
- `resume` (PDF binary)

## Deploy to Vercel

Import the GitHub repository into Vercel and add `N8N_RESUME_WEBHOOK_URL` under Project Settings → Environment Variables.
