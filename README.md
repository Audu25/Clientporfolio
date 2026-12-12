# Ufedo Audu — Forward Deployed AI Engineer

Portfolio site, live at https://www.ufedoaudu.dev. Next.js, Tailwind CSS and Framer Motion, deployed on Vercel from `main`.

## Run it

```bash
npm ci
npm run dev
```

Before pushing: `npm run lint` and `npm run build`.

## Where things live

- `lib/site.ts`: contact details and links
- `app/page.tsx`: home page content
- `app/work/telecom-ticket-triage/page.tsx`: case study
- `public/cv/`: the downloadable CV
- `data/profile.md`: the only facts the chat assistant answers from
- `app/api/chat/route.ts`: the chat server route and its limits (`lib/chat-limits.ts`)

## Chat assistant

It shows on the live site only when `data/profile.md` starts with `status: approved` and has no `[UNSURE` markers. `npm run dev` shows drafts.

It needs `ANTHROPIC_API_KEY`: in Vercel under Settings, Environment Variables, and locally in `.env.local` (ignored by git). Never prefix it with `NEXT_PUBLIC_`. `CHAT_MODEL` optionally overrides the model (default `claude-opus-5-5`).
