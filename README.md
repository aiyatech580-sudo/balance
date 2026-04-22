# BalanceUp

AI-powered teen wellness app (React + TypeScript + Vite) with chat coaching and balance tracking.

## Local run

1. Create `.env` from `.env.example`
2. Set `OPENAI_API_KEY`
3. Start app:

```bash
npm install
npm run dev
```

## Netlify deploy

This repo is configured for Netlify:

- frontend publish directory: `dist`
- serverless function: `netlify/functions/chat.ts`
- redirect: `/api/chat` -> `/.netlify/functions/chat`

Set this environment variable in Netlify project settings:

- `OPENAI_API_KEY`
# balance
