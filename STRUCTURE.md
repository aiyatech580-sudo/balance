# Project Structure

- `src/` - main app code (screens, components, hooks, utils)
- `api/` - Vercel serverless endpoint (`api/chat.ts`)
- `netlify/functions/` - Netlify serverless endpoint (`chat.ts`)
- `public/` - static assets used by app and PWA
- `dist/` - build output (generated, safe to recreate)
- `ATOMIC_HABITS_*.md` - product/content references
- `PROJECT_DESCRIPTION.md`, `TECHNOVATION_BEGINNER_SUBMISSION.md` - submission docs

## Cleanup done

- Removed duplicate root assets:
  - `1.svg` (duplicate of `public/1.svg`)
  - `2.svg` (duplicate of `public/2.svg`)
- Removed temporary Netlify update cache file.
