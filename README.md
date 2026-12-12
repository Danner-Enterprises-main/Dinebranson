# DineBranson.com

Next.js (App Router) site for DineBranson: restaurant directory, free-coupon lead form, and a restaurant owner portal.

## Run it

    npm install
    cp .env.example .env.local   # fill in the two Supabase values
    npm run dev

Without Supabase values the site still runs: the directory shows the 77 seed restaurants in `src/data/seed.ts`,
the coupon form works in preview mode (nothing is saved), and the portal says it is not connected.

## Connect the database

1. Create a Supabase project.
2. Run `supabase/migrations/0001_init.sql`, then `supabase/seed.sql`.
3. In Supabase Auth settings, set the Site URL to the live address and add `<site>/auth/callback` as a redirect URL.
4. Set `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` and `NEXT_PUBLIC_SITE_URL` on the host.

## How it fits together

- `src/lib/data.ts`: cached public reads of restaurants (falls back to seed data).
- `src/app/coupons` + `src/components/CouponForm.tsx`: the 2-screen coupon request. Leads are saved through the
  `save_lead` database function; a partial lead is saved as soon as a valid phone or email is entered.
- `src/app/portal`, `src/app/claim/[slug]`: owner sign-in by email link, claim request, listing editor.
  Approve a claim by running `select public.approve_claim('<claim id>');` in the Supabase SQL editor.
- `src/proxy.ts` and `next.config.ts`: permanent redirects from the old site's URLs.

## Not built yet

- Forwarding leads to the sales system (SMASH CreateContact) and ActiveCampaign. See the TODO in `src/app/coupons/actions.ts`.
- Photo and menu uploads, staff admin screens, owner stats, paid placements.
- Real Terms and Privacy text (`src/app/terms`, `src/app/privacy` are placeholders).
- Analytics and ad tags, bot protection (Cloudflare Turnstile) on the forms.
