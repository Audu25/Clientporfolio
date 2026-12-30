# Ufedo Audu — Forward Deployed AI Engineer

Portfolio site, live at https://www.ufedoaudu.dev. Next.js, Tailwind CSS and Framer Motion, deployed on Vercel from `main`.

## Run it

```bash
npm ci
npm run dev
```

Before pushing: `npm run lint`, `npm test` and `npm run build`. CI runs all three.

## Where things live

- `lib/site.ts`: contact details and links
- `app/page.tsx`: home page content
- `app/work/`: the case studies
- `lib/flows.ts`: the architecture diagrams, drawn by `components/FlowDiagram.tsx`
- `lib/proof.ts`: repository links, test counts and commands shown with each project
- `data/triage/eval-results.json`: a copy of the triage repo's `results/eval_results.json`. Once it has an `llm_agent` entry, the site leads with the Claude agent's numbers
- `lib/customer-story.ts`: the customer story. It stays off the live site while any `TODO(Ufedo)` is left in it
- `public/cv/`: the downloadable CV
- `data/profile.md`: the only facts the chat assistant answers from
- `app/api/chat/route.ts`: the chat server route and its limits (`lib/chat-limits.ts`)

## Chat assistant

It shows on the live site only when `data/profile.md` starts with `status: approved` and has no `[UNSURE` markers. `npm run dev` shows drafts.

It needs `ANTHROPIC_API_KEY`: in Vercel under Settings, Environment Variables, and locally in `.env.local` (ignored by git). Never prefix it with `NEXT_PUBLIC_`. `CHAT_MODEL` optionally overrides the model (default `claude-opus-5-5`).

## Client reviews

Visitors leave a review on the home page. It stays private until you approve it at `/admin/reviews`. Reviews are stored in Upstash Redis (`lib/reviews.ts`). Without storage the site still builds and runs, with no reviews and no "Leave a review" button.

### Set up in Vercel

1. In the project, open **Storage**, choose **Upstash** from the Marketplace, create a free **Redis** database and connect it to the project. This adds the storage variables for you.
2. Under **Settings, Environment Variables**, add `REVIEWS_ADMIN_PASSWORD` and `REVIEWS_ADMIN_SECRET`.
3. Redeploy. New variables only apply to new deployments.

| Variable | Needed | What it is |
| --- | --- | --- |
| `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN` | yes | Storage. `KV_REST_API_URL` and `KV_REST_API_TOKEN` work instead |
| `REVIEWS_ADMIN_PASSWORD` | yes | Password for `/admin/reviews`. Use a long, unique one |
| `REVIEWS_ADMIN_SECRET` | yes | Signs the login cookie. A random value, for example from `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"` |
| `RESEND_API_KEY` | no | Emails you (the address in `lib/site.ts`) when a review arrives |
| `REVIEWS_EMAIL_FROM` | no | Sender on a domain verified in Resend. The default sender only delivers if your Resend account uses the same address as `lib/site.ts` |

Put the same variables in `.env.local` to run reviews locally. Never prefix them with `NEXT_PUBLIC_`. Preview deployments use the live database if the storage is connected to them.

Limits: 3 reviews per IP address per day, 5 login attempts per 15 minutes, and a login lasts 12 hours.
