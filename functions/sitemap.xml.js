// The sitemap XML is generated dynamically by a Supabase Edge Function.
// This Pages Function PROXIES that XML and serves it from
// khobornaw.pages.dev itself — Google Search Console cannot read a
// sitemap that redirects to another domain, so no redirect here.
export async function onRequest() {
  const upstream = await fetch(
    "https://rmagavbbldewnxnndafv.supabase.co/functions/v1/sitemap"
  );
  const body = await upstream.text();
  return new Response(body, {
    status: 200,
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, max-age=600",
    },
  });
}
