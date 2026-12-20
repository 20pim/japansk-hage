# Den japanske hagen på Nesodden

The website for the private Japanese garden at Nesodden, in Norwegian (default) and English.

- **Pages:** Home, Our Story, Ikebana (with gallery, courses, Zen and Japanese touch sub-pages), Ikebana blog (search, categories, sorting), Plan Your Visit (with the booking form), Privacy. Norwegian at `/`, English under `/en/`.
- **Built with** [Astro](https://astro.build) as a static site. Photos are optimised at build time.
- **Booking form** is sent to [Formspree](https://formspree.io), a form service that emails each request to `lisbeth@ikebana.no`, filters spam and validates on its server. The form also has a hidden honeypot field and a minimum fill-in time. No private keys are in the website code; the Formspree form address is public by design.
- **Blog** is recreated from the public Blogger feed of www.ikebana.no, so no Blogger login is needed. A GitHub Action (`.github/workflows/import-blog.yml`) fetches all posts every night and saves them in `src/data/posts.json`. Post images are still loaded from Blogger's image servers.

## Hosting on GitHub Pages

The site is published by `.github/workflows/deploy.yml` on every push to `main` and after each nightly blog import, at **https://20pim.github.io/japansk-hage/**.

One-time setup (repository owner):

1. **Settings → Pages → Build and deployment → Source: GitHub Actions.**
2. Create a free form at [formspree.io](https://formspree.io) with `lisbeth@ikebana.no` as the recipient (Formspree sends a confirmation email to that address). Copy the form address, e.g. `https://formspree.io/f/abcdwxyz`.
3. **Settings → Secrets and variables → Actions → Variables → New repository variable:** `PUBLIC_BOOKING_ENDPOINT` = the Formspree address. Then run **Actions → Publiser på GitHub Pages → Run workflow**.

Until step 3 is done, the booking page shows the email address instead of the form.

**Own domain later:** add it under Settings → Pages → Custom domain, then set the repository variables `SITE_URL` (e.g. `https://www.example.no`) and `BASE_PATH` = `/`.

### Alternative: Cloudflare Pages

`functions/api/booking.js` is a ready server function for Cloudflare Pages (Resend email + Turnstile + server-side validation) if you later want the form handled on your own backend. Set `PUBLIC_BOOKING_ENDPOINT=/api/booking`, `BASE_PATH=/`, and the variables `RESEND_API_KEY`, `BOOKING_FROM`, `BOOKING_TO`, `TURNSTILE_SECRET_KEY` in Cloudflare.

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
npm run build          # output in dist/
```
