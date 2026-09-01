# CloudCut Studio v8

Vercel deployment fix: the production build uses `next build --webpack` instead of the Next.js 16 default Turbopack build, because the browser FFmpeg integration is loaded client-side and the first Vercel build stalled during optimized production compilation.

## Deploy
- Upload this project to Vercel.
- Framework: Next.js
- Build command: `npm run build` (already configured)
- Add environment variables in Vercel before using cloud/AI features:
  - `NEXT_PUBLIC_SUPABASE_URL`
  - `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
  - `OPENAI_API_KEY`
  - YouTube OAuth variables when configured.
