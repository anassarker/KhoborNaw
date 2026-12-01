import { useEffect } from 'react';
import { useSiteStore } from '../../store/siteStore';

/**
 * Injects site-wide third-party scripts configured by the site owner in
 * Admin → Settings: Google Analytics (gtag.js), Google AdSense, and Adsterra.
 *
 * Scripts come ONLY from the admin-controlled site settings — never from
 * URLs or visitor input. Each unique script is injected at most once per
 * page load, guarded by a module-level set plus a data attribute.
 */

const injectedKeys = new Set<string>();

function injectScriptElement(source: {
  src?: string;
  inline?: string;
  async?: boolean;
  crossOrigin?: string | null;
  attrs?: Record<string, string>;
}): void {
  const key = source.src ? `src:${source.src}` : `inline:${(source.inline ?? '').slice(0, 200)}`;
  if (injectedKeys.has(key)) return;
  if (source.src && document.head.querySelector(`script[src="${CSS.escape(source.src)}"]`)) {
    injectedKeys.add(key);
    return;
  }
  injectedKeys.add(key);

  const el = document.createElement('script');
  if (source.src) el.src = source.src;
  if (source.async) el.async = true;
  if (source.crossOrigin) el.crossOrigin = source.crossOrigin;
  if (source.attrs) {
    for (const [name, value] of Object.entries(source.attrs)) {
      el.setAttribute(name, value);
    }
  }
  el.setAttribute('data-site-script', 'true');
  if (source.inline) el.textContent = source.inline;
  document.head.appendChild(el);
}

/** Extract every <script> tag (src + inline) from admin-pasted markup and inject real elements. */
function injectScriptsFromMarkup(markup: string): void {
  if (!markup || !markup.trim()) return;
  const doc = new DOMParser().parseFromString(markup, 'text/html');
  doc.querySelectorAll('script').forEach((tag) => {
    const attrs: Record<string, string> = {};
    for (const attr of Array.from(tag.attributes)) {
      if (!['src', 'async', 'crossorigin'].includes(attr.name)) {
        attrs[attr.name] = attr.value;
      }
    }
    injectScriptElement({
      src: tag.getAttribute('src') || undefined,
      inline: tag.textContent?.trim() ? tag.textContent : undefined,
      async: tag.hasAttribute('async'),
      crossOrigin: tag.getAttribute('crossorigin'),
      attrs,
    });
  });
}

function injectGoogleAnalytics(measurementId: string): void {
  const id = measurementId.trim();
  if (!id) return;
  injectScriptElement({
    src: `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(id)}`,
    async: true,
  });
  injectScriptElement({
    inline:
      'window.dataLayer = window.dataLayer || [];' +
      'function gtag(){dataLayer.push(arguments);}' +
      "gtag('js', new Date());" +
      `gtag('config', ${JSON.stringify(id)});`,
  });
}

export const SiteScripts: React.FC = () => {
  const settings = useSiteStore((s) => s.settings);

  useEffect(() => {
    if (settings.google_analytics_id) {
      injectGoogleAnalytics(settings.google_analytics_id);
    }
    if (settings.adsense_script) {
      injectScriptsFromMarkup(settings.adsense_script);
    }
    if (settings.adsterra_script) {
      injectScriptsFromMarkup(settings.adsterra_script);
    }
  }, [settings.google_analytics_id, settings.adsense_script, settings.adsterra_script]);

  return null;
};
