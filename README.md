# Den japanske hagen på Nesodden

The website for the private Japanese garden at Nesodden, in Norwegian (default) and English.

- **Pages:** Home, The Garden, Our Story, Plan Your Visit, Book a Visit, Ikebana blog, Privacy. Norwegian at `/`, English under `/en/`.
- **Built with** [Astro](https://astro.build) as a static site. Photos are optimised at build time.
- **Booking form** posts to a small server function (`functions/api/booking.js`) that validates everything on the server, blocks spam (Cloudflare Turnstile, a hidden honeypot field and a minimum fill-in time) and emails the request to `lisbeth@ikebana.no` through [Resend](https://resend.com). No keys are in the website code.
- **Blog** is recreated from the public feed of www.ikebana.no, so no Blogger login is needed. A GitHub Action (`.github/workflows/import-blog.yml`) fetches all posts every night and saves them in `src/data/posts.json`. Post images are still loaded from Blogger's image servers.

## Hosting on Cloudflare Pages (free)

1. Create a free account at [dash.cloudflare.com](https://dash.cloudflare.com).
2. **Workers & Pages → Create → Pages → Connect to Git**, pick `20pim/japansk-hage`.
3. Build settings: framework preset **Astro**, build command `npm run build`, output directory `dist`.
4. Under **Settings → Environment variables**, add:

   | Name | Value |
   | --- | --- |
   | `RESEND_API_KEY` | API key from resend.com (mark as secret) |
   | `BOOKING_FROM` | e.g. `Den japanske hagen <booking@ikebana.no>`. The domain must be verified in Resend. |
   | `BOOKING_TO` | `lisbeth@ikebana.no` (default if left out) |
   | `TURNSTILE_SECRET_KEY` | secret key from Cloudflare Turnstile (mark as secret) |
   | `PUBLIC_TURNSTILE_SITE_KEY` | site key from Cloudflare Turnstile (used when the site is built) |
   | `SITE_URL` | the final address, e.g. `https://www.example.no` |

5. Deploy. Every push to `main` (including the nightly blog update) deploys again.

**Turnstile:** Cloudflare dashboard → Turnstile → Add site, with the site's domain. Until both Turnstile keys are set, the form still works and relies on the honeypot and timing checks.

**Resend:** create an account, add and verify the sending domain (it asks for a few DNS records), then create an API key with "sending access".

## Editing content

- Prices, season and group size: `src/i18n.ts` (`facts`).
- Page texts: `src/views/*.astro`. Each file has the Norwegian (`no`) and English (`en`) text side by side.
- Photos: `src/assets/photos/`. The slideshow on the home page is listed in `src/lib/photos.ts`.
- More family history can be added in `src/views/Story.astro`.

## Running locally

```sh
npm install
npm run dev            # http://localhost:4321
npm run import:blog    # fetch the latest blog posts
npm run build && npx wrangler pages dev dist   # test the site together with the booking function
```

For the booking function locally, put the variables in a `.dev.vars` file (see `.dev.vars.example`). It is ignored by git.
