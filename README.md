# Applywork — applywork.cv

AI-powered CV maker, resume builder and career platform by **KEDRE TECH**.
Live at https://applywork.cv — free templates plus Premium templates
($1–$2 / 100–200 Ethiopian birr) and a Pro plan ($10 / 1,500 birr), paid
manually via Telebirr, CBE or Binance USDT with admin verification, so job
seekers without cards can afford it. Built to help job seekers in Ethiopia
and Africa create ATS-friendly CVs in minutes.

## What's here

| Path | Purpose |
|---|---|
| `index.html` | App shell, SEO/OG meta, header/footer |
| `styles.css` | Brand design system (navy `#142B4A`, blue `#2563EB`, teal `#14B8A6`), responsive + print (A4 PDF) styles |
| `app.js` | Vanilla-JS SPA: homepage, 46 templates with live previews, full CV builder (autosave, undo/redo, design controls, section order, photo), PDF print export, real DOCX (OOXML) export, AI tools (generator, improver, ATS checker, job matcher), cover letter generator, local accounts + dashboard, local admin, pricing, Premium/Pro unlock, user–admin chat, privacy/terms/support |
| `api/ai.js` | Vercel serverless AI proxy (see below) |
| `examples/*.html` | 12 static SEO CV-example pages (generated) |
| `advice/*.html` | 6 static SEO career-advice articles (generated) |
| `tools/build-pages.py` | Regenerates `examples/`, `advice/`, `sitemap.xml` |
| `vercel.json`, `robots.txt`, `sitemap.xml`, `site.webmanifest`, `favicon.svg`, `og-image.svg` | Deploy + SEO assets |

No build step and no external JS/CSS CDNs (Google Fonts Inter/Manrope with
system-font fallback only), so it deploys to Vercel as-is.

## Run locally

```bash
cd applywork
python3 -m http.server 8000
# open http://localhost:8000
python3 tools/build-pages.py   # regenerate SEO pages + sitemap
```

Note: `/api/ai` only exists on Vercel (or `vercel dev`). In a plain static
preview the frontend automatically falls back to its built-in local writing
engine, so every AI feature still works.

## Production environment variables (Vercel project settings)

| Variable | Needed for | Status |
|---|---|---|
| `OPENAI_API_KEY` | Cloud AI writing via `api/ai.js` (key stays server-side; without it the API returns `501 ai_not_configured` and the local engine is used) | **User to provide** |
| `OPENAI_MODEL` | Optional model override (default `gpt-4o-mini`) | Optional |
| `DATABASE_URL` | Postgres for cloud accounts, document sync, waitlist/newsletter/support storage, real admin analytics | **User to provide + backend work** |
| `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` | Google sign-in (button currently labelled "Coming soon") | **User to provide + backend work** |
| `STRIPE_SECRET_KEY` / `STRIPE_WEBHOOK_SECRET` / price IDs | Premium checkout when pricing is decided (admin pricing editor exists; checkout intentionally not faked) | **Later, when Premium launches** |
| Email provider key (e.g. Resend) | Password recovery, email verification, waitlist/newsletter sending | **User to provide + backend work** |

Never put secrets in frontend code; `api/ai.js` reads keys from the server
environment only.

## Honest current limits

- **Accounts & documents are local.** Sign-up/sign-in, CVs, cover letters,
  saved templates, waitlist, newsletter and support messages are stored in the
  visitor's browser (`localStorage`; passwords as SHA-256 hashes). This is
  stated in the UI (dashboard + privacy page). Cloud sync needs
  `DATABASE_URL` + auth backend.
- **AI is local-first.** The built-in rule-based engine handles summaries,
  bullet strengthening, grammar, cover letters, ATS scoring and keyword
  matching offline. Setting `OPENAI_API_KEY` upgrades writing quality via
  `/api/ai` with automatic fallback.
- **PDF export** uses the browser print pipeline with an A4 print stylesheet
  (choose "Save as PDF"). **DOCX export** generates a real OOXML `.docx`
  (stored zip entries + CRC32) with styled headings and bullets.
- **Premium** has no price and no checkout by design (free-only launch).
  The admin panel (`#admin`, passcode set on first visit) can set prices for
  later; they then appear on the Pricing page with recurring terms and a
  "checkout coming soon" note — still no fake payment flow.
- **Admin** is a local panel (counts, template visibility, pricing editor,
  waitlist/newsletter/support lists, JSON export) until the database is
  connected. Career articles are managed in `tools/build-pages.py`.
- No fake testimonials, statistics or pricing are shown anywhere.

## Deploy (for the parent/owner — not done by the build)

1. Create the Vercel project from this folder (framework preset: Other, no
   build command, output = root).
2. Add `applywork.cv` (+ `www`) domains and point DNS as Vercel instructs.
3. Optionally set `OPENAI_API_KEY` in Vercel env vars and redeploy.
4. Submit `https://applywork.cv/sitemap.xml` in Google Search Console.

## License

Applywork is free and open-source software licensed under the
[GNU Affero General Public License v3.0](LICENSE) (AGPL-3.0).
Copyright (C) 2026 Kedre Seman / KEDRE TECH.
