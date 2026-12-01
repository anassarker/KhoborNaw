// Dynamic sitemap for NewsToday - generated live from the posts table.
import { createClient } from "jsr:@supabase/supabase-js@2";

const BASE = "https://khobornaw.netlify.app";

Deno.serve(async () => {
  const supabase = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_ANON_KEY")!
  );
  const [{ data: posts }, { data: cats }, { data: jobs }] = await Promise.all([
    supabase.from("posts").select("slug,updated_at").eq("status", "published").order("created_at", { ascending: false }).limit(1000),
    supabase.from("categories").select("slug").limit(100),
    supabase.from("jobs").select("slug,created_at").eq("status", "published").order("deadline", { ascending: true }).limit(500),
  ]);
  const urls: string[] = [];
  const add = (path: string, priority: string, freq: string, lastmod?: string) => {
    urls.push(`  <url><loc>${BASE}${path}</loc>${lastmod ? `<lastmod>${lastmod.slice(0, 10)}</lastmod>` : ""}<changefreq>${freq}</changefreq><priority>${priority}</priority></url>`);
  };
  add("/", "1.0", "hourly");
  add("/news", "0.9", "hourly");
  add("/jobs", "0.9", "daily");
  add("/about", "0.5", "monthly");
  add("/contact", "0.5", "monthly");
  add("/privacy", "0.3", "yearly");
  add("/dmca", "0.3", "yearly");
  for (const c of cats ?? []) if (c.slug) add(`/category/${encodeURIComponent(c.slug)}`, "0.7", "hourly");
  for (const p of posts ?? []) if (p.slug) add(`/news/${encodeURIComponent(p.slug)}`, "0.8", "daily", p.updated_at);
  for (const j of jobs ?? []) if (j.slug) add(`/jobs/${encodeURIComponent(j.slug)}`, "0.8", "daily", j.created_at);
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join("\n")}\n</urlset>`;
  return new Response(xml, {
    headers: { "Content-Type": "application/xml; charset=utf-8", "Cache-Control": "public, max-age=600" },
  });
});
