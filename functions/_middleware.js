// Server-side SEO for KhoborNaw detail pages (Cloudflare Pages Function).
//
// The site is a client-side SPA, so the initial HTML for every
// /news/<slug> and /jobs/<slug> used to carry the homepage title,
// canonical and og tags. Crawlers that do not run JS (or whose JS
// fetch fails) therefore saw the wrong page identity. This middleware
// fetches the published record from Supabase REST and rewrites the
// initial HTML head with per-page title, description, canonical,
// Open Graph, Twitter card and JSON-LD, plus a minimal server-rendered
// article block inside #root. React uses createRoot (no hydration),
// so it simply replaces that block when it mounts. Unknown slugs and
// any fetch failure fall through to the untouched SPA response.

const BASE = "https://khobornaw.pages.dev";
const SUPABASE_URL = "https://rmagavbbldewnxnndafv.supabase.co";
const ANON_KEY = "sb_publishable_PeJZtl7FSE0XG-HGMeE4Kg__-tlqija";
const SITE_NAME = "খবরনাও";
const DEFAULT_IMAGE = `${BASE}/og-image.jpg`;

function esc(s) {
  return String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function cleanText(s) {
  return String(s ?? "")
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function truncate(s, max) {
  const text = cleanText(s);
  if (text.length <= max) return text;
  const cut = text.slice(0, max);
  const lastSpace = cut.lastIndexOf(" ");
  return (lastSpace > max * 0.6 ? cut.slice(0, lastSpace) : cut).trim();
}

function absoluteUrl(u) {
  if (!u) return DEFAULT_IMAGE;
  if (/^https?:\/\//i.test(u)) return u;
  return BASE + (u.startsWith("/") ? u : `/${u}`);
}

function paragraphs(s, maxParas) {
  return String(s ?? "")
    .split(/\n+/)
    .map((p) => cleanText(p))
    .filter(Boolean)
    .slice(0, maxParas);
}

async function fetchRecord(table, fields, slug) {
  const url =
    `${SUPABASE_URL}/rest/v1/${table}?select=${fields}` +
    `&slug=eq.${encodeURIComponent(slug)}&status=eq.published&limit=1`;
  try {
    const r = await fetch(url, {
      headers: { apikey: ANON_KEY, Authorization: `Bearer ${ANON_KEY}` },
      signal: AbortSignal.timeout(5000),
    });
    if (!r.ok) return null;
    const rows = await r.json();
    return Array.isArray(rows) && rows.length ? rows[0] : null;
  } catch (e) {
    return null;
  }
}

function pageData(kind, slug, rec) {
  const canonical = `${BASE}/${kind}/${encodeURIComponent(rec.slug || slug)}`;
  if (kind === "news") {
    const rawTitle = cleanText(rec.seo_title || rec.title);
    const title = rawTitle.includes(SITE_NAME)
      ? rawTitle
      : `${rawTitle} | ${SITE_NAME}`;
    const description = truncate(rec.seo_description || rec.excerpt || rec.content, 300);
    const image = absoluteUrl(rec.featured_image);
    return {
      title,
      description,
      canonical,
      image,
      ogType: "article",
      published: rec.created_at || null,
      modified: rec.updated_at || rec.created_at || null,
      jsonLd: {
        "@context": "https://schema.org",
        "@type": "NewsArticle",
        headline: cleanText(rec.title),
        description,
        image: [image],
        datePublished: rec.created_at || undefined,
        dateModified: rec.updated_at || rec.created_at || undefined,
        mainEntityOfPage: canonical,
        author: { "@type": "Organization", name: SITE_NAME, url: BASE },
        publisher: { "@type": "Organization", name: SITE_NAME, url: BASE },
      },
      heading: cleanText(rec.title),
      imageAlt: cleanText(rec.title),
      paras: paragraphs(rec.content || rec.excerpt, 12),
    };
  }
  const title = `${cleanText(rec.title)} | ${SITE_NAME} চাকরির খবর`;
  const description = truncate(
    `${rec.organization ? `${cleanText(rec.organization)}: ` : ""}${rec.description || ""}`,
    300
  );
  const paras = [];
  if (rec.organization) paras.push(`প্রতিষ্ঠান: ${cleanText(rec.organization)}`);
  if (rec.total_posts != null) paras.push(`পদসংখ্যা: ${rec.total_posts}টি`);
  if (rec.deadline) paras.push(`আবেদনের শেষ তারিখ: ${rec.deadline}`);
  paras.push(...paragraphs(rec.description, 12));
  return {
    title,
    description,
    canonical,
    image: DEFAULT_IMAGE,
    ogType: "website",
    published: rec.created_at || null,
    modified: rec.created_at || null,
    jsonLd: {
      "@context": "https://schema.org",
      "@type": "JobPosting",
      title: cleanText(rec.title),
      description: cleanText(rec.description),
      datePosted: rec.created_at || undefined,
      validThrough: rec.deadline || undefined,
      hiringOrganization: {
        "@type": "Organization",
        name: cleanText(rec.organization) || SITE_NAME,
      },
      url: canonical,
    },
    heading: cleanText(rec.title),
    imageAlt: "",
    paras,
  };
}

export async function onRequest(context) {
  const { request } = context;
  if (request.method !== "GET" && request.method !== "HEAD") {
    return context.next();
  }
  const url = new URL(request.url);
  const match = url.pathname.match(/^\/(news|jobs)\/([^/]+)\/?$/);
  if (!match) return context.next();

  const kind = match[1];
  let slug;
  try {
    slug = decodeURIComponent(match[2]);
  } catch (e) {
    return context.next();
  }
  if (!slug || slug.length > 200) return context.next();

  const rec =
    kind === "news"
      ? await fetchRecord(
          "posts",
          "title,slug,content,excerpt,featured_image,seo_title,seo_description,created_at,updated_at",
          slug
        )
      : await fetchRecord(
          "jobs",
          "title,organization,slug,description,total_posts,deadline,created_at",
          slug
        );
  if (!rec) return context.next();

  const response = await context.next();
  const contentType = response.headers.get("content-type") || "";
  if (!response.ok || !contentType.includes("text/html")) return response;

  const page = pageData(kind, slug, rec);
  const jsonLd = JSON.stringify(page.jsonLd).replace(/</g, "\\u003c");
  const articleHtml =
    `<article style="max-width:760px;margin:0 auto;padding:96px 16px 48px">` +
    `<h1>${esc(page.heading)}</h1>` +
    (kind === "news" && page.image
      ? `<p><img src="${esc(page.image)}" alt="${esc(page.imageAlt)}" style="max-width:100%;height:auto" /></p>`
      : "") +
    page.paras.map((p) => `<p>${esc(p)}</p>`).join("") +
    `</article>`;

  const setMeta = (value) => ({
    element(el) {
      el.setAttribute("content", value);
    },
  });

  const rewritten = new HTMLRewriter()
    .on("html", {
      element(el) {
        el.setAttribute("lang", "bn");
      },
    })
    .on("title", {
      element(el) {
        el.setInnerContent(page.title);
      },
    })
    .on('meta[name="description"]', setMeta(page.description))
    .on('link[rel="canonical"]', {
      element(el) {
        el.setAttribute("href", page.canonical);
      },
    })
    .on('meta[property="og:title"]', setMeta(page.title))
    .on('meta[property="og:description"]', setMeta(page.description))
    .on('meta[property="og:type"]', setMeta(page.ogType))
    .on('meta[property="og:url"]', setMeta(page.canonical))
    .on('meta[property="og:image"]', setMeta(page.image))
    .on('meta[name="twitter:title"]', setMeta(page.title))
    .on('meta[name="twitter:description"]', setMeta(page.description))
    .on('meta[name="twitter:image"]', setMeta(page.image))
    .on("head", {
      element(el) {
        if (page.published) {
          el.append(
            `<meta property="article:published_time" content="${esc(page.published)}" />`,
            { html: true }
          );
        }
        if (page.modified) {
          el.append(
            `<meta property="article:modified_time" content="${esc(page.modified)}" />`,
            { html: true }
          );
        }
        el.append(
          `<script type="application/ld+json">${jsonLd}</script>`,
          { html: true }
        );
      },
    })
    .on("#root", {
      element(el) {
        el.setInnerContent(articleHtml, { html: true });
      },
    })
    .transform(response);

  const headers = new Headers(rewritten.headers);
  headers.set("Cache-Control", "public, max-age=300, s-maxage=3600");
  return new Response(rewritten.body, {
    status: rewritten.status,
    statusText: rewritten.statusText,
    headers,
  });
}
