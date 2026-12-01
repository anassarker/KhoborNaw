// The sitemap is generated dynamically by a Supabase Edge Function.
// On Netlify a _redirects rule sent /sitemap.xml there; Cloudflare Pages
// does not honour that external redirect rule, so this Pages Function
// performs the same 301 redirect.
export function onRequest() {
  return Response.redirect(
    "https://rmagavbbldewnxnndafv.supabase.co/functions/v1/sitemap",
    301
  );
}
