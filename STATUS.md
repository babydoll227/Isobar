# Isobar status (2026-12-14)

## Live
- Web app (main, paid Pro): https://isobar-9bu.pages.dev (Cloudflare Pages, auto-deploys from GitHub main since 2026-12-17) and https://isobar-rho.vercel.app (Vercel, auto from GitHub main)
- iPhone/Android page (folder `mobile-site/`): https://isobar-mobile.pages.dev and https://isobar-mobile.vercel.app
- Microsoft Store: submitted 2026-12-14, Store ID 9P2MJDL29Z7L (in certification)

## Accounts and billing
- Accounts are optional. Sign-in only needed for Pro. `account.html`, `delete-account.html`.
- Supabase project "isobar" (ref iuvbjvdaycyssvbuqxan). Schema and edge functions in `supabase/`. Function secrets set: STRIPE_WEBHOOK_SECRET, STRIPE_PRICE_MONTHLY.
- Stripe (public name Gwynn LLC): Isobar Pro $2.99/month and $19.99/year. Payment Links and portal in `config.js`. Webhook -> supabase functions/v1/stripe-webhook.

## To do next
- Android 1.3.0 (versionCode 4, SDK 35) built 2026-12-17; back up the upload keystore privately (never commit it).
- Real test purchase + refund to confirm Pro unlocks.
- Re-shoot store screenshots; iOS build needs a Mac with Xcode.
- Weather: MET Norway via Supabase function `wx` (CC BY 4.0, commercial OK). History recorded on device. City search: Photon (on device).
