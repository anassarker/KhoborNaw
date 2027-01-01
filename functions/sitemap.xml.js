// Dynamic sitemap for KhoborNaw on Cloudflare Pages - generated directly
// from Supabase REST on each request (same pattern as CineZora).
// Replaces the old version that proxied a Supabase Edge Function: the
// extra hop made Google Search Console fetches time out ("Couldn't fetch").
const BASE = "https://khobornaw.pages.dev";
const SUPABASE_URL = "https://rmagavbbldewnxnndafv.supabase.co";
const ANON_KEY = "sb_publishable_PeJZtl7FSE0XG-HGMeE4Kg__-tlqija";

async function query(path) {
  try {
    const r = await fetch(`${SUPABASE_URL}/rest/v1/${path}`, {
      headers: { apikey: ANON_KEY, Authorization: `Bearer ${ANON_KEY}` },
    });
    if (!r.ok) return [];
    return await r.json();
  } catch (e) { return []; }
}

function esc(s) {
  return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

export async function onRequest() {
  const today = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Dhaka" });
  const [posts, jobs, cats] = await Promise.all([
    query("posts?select=slug,created_at&status=eq.published&order=created_at.desc&limit=1000"),
    query(`jobs?select=slug,created_at&status=eq.published&deadline=gte.${today}&order=created_at.desc&limit=1000`),
    query("categories?select=slug&limit=200"),
  ]);
  const urls = [];
  const add = (path, priority, freq, lastmod) =>
    urls.push({ loc: BASE + path, priority, freq, lastmod });
  add("/", "1.0", "hourly");
  add("/news", "0.9", "hourly");
  add("/jobs", "0.9", "daily");
  add("/jobs/running", "0.9", "daily");
  add("/about", "0.5", "monthly");
  add("/contact", "0.5", "monthly");
  add("/privacy", "0.3", "yearly");
  add("/dmca", "0.3", "yearly");
  for (const c of cats) if (c.slug) add(`/category/${encodeURIComponent(c.slug)}`, "0.7", "hourly");
  for (const p of posts) if (p.slug) add(`/news/${encodeURIComponent(p.slug)}`, "0.8", "daily", p.created_at);
  for (const j of jobs) if (j.slug) add(`/jobs/${encodeURIComponent(j.slug)}`, "0.8", "daily", j.created_at);
  const body =
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
    urls
      .map(
        (u) =>
          `  <url><loc>${esc(u.loc)}</loc>${
            u.lastmod ? `<lastmod>${new Date(u.lastmod).toISOString().slice(0, 10)}</lastmod>` : ""
          }<changefreq>${u.freq}</changefreq><priority>${u.priority}</priority></url>`
      )
      .join("\n") +
    `\n</urlset>`;
  return new Response(body, {
    status: 200,
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
}
