# NewsToday — Deployment Guide

NewsToday is a React + Vite + Tailwind CSS news site backed by Supabase (database, auth, storage).
The frontend is a static SPA: build it once and host `dist/` on any static host.

> **Graceful fallback:** if the Supabase env vars are missing, or Supabase is unreachable / tables are
> empty, all public pages automatically fall back to built-in demo data (`src/lib/mockData.ts`) so the
> site never shows a white screen. Admin pages always write to Supabase.

---

## 0. IMPORTANT: use a NEW Supabase project

Create a **brand-new Supabase project for NewsToday**. Do **NOT** run this schema in the CineZora
project — the two sites must have completely separate databases, users, and content. Running the
NewsToday schema (or creating the NewsToday admin) inside the CineZora project would mix the two
sites' data and logins.

## 1. Supabase setup

1. Create the new project at [supabase.com](https://supabase.com) (see step 0 above).
2. Open **SQL Editor** and run the full contents of `supabase_publish_schema.sql`. This creates:
   `profiles`, `posts`, `categories`, `ads`, `comments`, `settings`, the `media` storage
   bucket, Row Level Security (RLS) policies, and lookup indexes.
   - Public users can only **read** published articles and **insert** unapproved, length-limited comments.
   - All writes are restricted to admins via `public.is_admin()` (a `profiles` row with `role = 'admin'`).

## 2. Create the admin user

1. In Supabase **Authentication → Users**, create your admin user (email + password).
2. Copy that user's UUID and run in the SQL Editor:

   ```sql
   update public.profiles set role = 'admin' where id = '<auth-user-uuid>';
   ```

3. Sign in at `/admin/login` with that account. Non-admin accounts are rejected by the app and by RLS.

## 3. Disable public sign-ups (security)

- **Disable public sign-ups:** after creating the admin, go to **Authentication → Settings** and turn
  **off** "Allow new users to sign up". The admin panel must never be open-registration.
- The **anon / publishable key is safe to expose** in the frontend *because RLS protects the data* —
  never weaken RLS policies to work around a permission error.
- **Never** put the `service_role` key in the frontend, in `.env` files used by Vite, or in git.
  It bypasses RLS completely. Only use it in trusted server-side scripts, if ever.
- Keep the real `.env` out of git (it is listed in `.gitignore`). `.env.example` shows the variable names.

## 4. Environment variables

Copy `.env.example` to `.env` and set:

| Variable | Description |
| --- | --- |
| `VITE_SUPABASE_URL` | Your NewsToday Supabase project URL (Project Settings → API) |
| `VITE_SUPABASE_ANON_KEY` | The anon / publishable key (safe for the browser; RLS protects data) |
| `VITE_SITE_URL` | Your real public domain — `https://newstoday.netlify.app` for now; used for canonical URLs, Open Graph and JSON-LD |

> Vite env vars are baked in at build time — rebuild after changing them.

## 5. Build

```bash
npm install
npm run build
```

Output goes to `dist/` (separate JS/CSS assets for proper caching — the site is **not** single-file).

## 6. Deploy — GitHub → Netlify auto-deploy

Push the code to GitHub and connect the repository to Netlify once; every later push to the
connected branch then rebuilds and republishes the site automatically.

- **Build command:** `npm run build`
- **Publish directory:** `dist`
- Set the three env vars from step 4 in Netlify under **Site configuration → Environment variables
  (Keys and secrets)** before the first build.
- `public/_redirects` + `public/_headers` (SPA fallback + security headers) are picked up
  automatically by Netlify. Client-side routes like `/news/...` and `/admin/...` rewrite to
  `/index.html` (HTTP 200). (`vercel.json` ships the same rules if you ever deploy to Vercel instead.)

> **Redeploys never erase content.** Articles, categories, comments, and settings live in Supabase,
> not in the site files — rebuilding or re-uploading code only changes the frontend, never the data.

## 7. Google AdSense

1. **Apply** at [google.com/adsense](https://www.google.com/adsense) with your site.
   - ⚠️ AdSense generally does **NOT** approve subdomains of free hosting platforms
     (such as `*.netlify.app`, `*.pages.dev`, or `*.vercel.app`). Attach a **custom domain**
     to the site first, and apply with that domain.
2. **Wait for approval.** Google reviews the site (content, navigation, policies) — this can
   take days to a few weeks.
3. **After approval, add the AdSense script:** copy the script tag Google gives you
   (AdSense → Ads → the `<script async src="https://pagead2.googlesyndication.com/…">` snippet)
   and paste it into **Admin → Settings → Ad Scripts → Google AdSense Script**, then Save.
   Settings are stored in Supabase and the script is injected site-wide automatically —
   no rebuild or redeploy is needed for this step.
4. **Update `ads.txt`:** in AdSense, open **Sites → ads.txt** and copy your line, which looks like
   `google.com, pub-XXXXXXXXXXXXXXXX, DIRECT, f08c47fec0942fa0`. Replace the placeholder comments
   in `public/ads.txt` with that real line (your own publisher ID, no leading `#`).
5. **Redeploy** so the updated `ads.txt` is served at `https://<your-domain>/ads.txt`, then
   confirm in AdSense that the ads.txt status turns green.
6. Per-placement ad units are managed separately in **Admin → Ads**; the Settings script
   is the site-wide loader/verification snippet.

The same Settings page also drives **Google Analytics** (paste a `G-…` Measurement ID in
Admin → Settings → Analytics) and **Adsterra** (paste its script in Ad Scripts) — both are
loaded from Supabase settings at runtime.

## 8. Post-deploy SEO steps

1. **Replace the placeholder domain** `https://newstoday.netlify.app` with your real domain (once a
   custom domain is attached) in: `VITE_SITE_URL` (then rebuild), `public/robots.txt`,
   `public/sitemap.xml`, and the canonical/OG URLs in `index.html`.
2. Add the site to **Google Search Console**, verify ownership, and submit
   `https://newstoday.netlify.app/sitemap.xml` (or `https://<your-domain>/sitemap.xml`).
3. Submit the sitemap to Bing Webmaster Tools as well.
4. The shipped `sitemap.xml` contains the static routes plus the category URLs — regenerate it
   from live Supabase content (adding `/news/<slug>` article URLs) as the site grows.
5. Check `/robots.txt` (admin is disallowed), `/sitemap.xml`, and an article page's meta tags
   (View Source → look for `og:` tags and `application/ld+json`) on the live site.

Firebase is intentionally not used — no Firebase configuration was supplied. Never expose Firebase
private credentials in a Vite client application.
