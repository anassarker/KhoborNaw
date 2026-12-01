export const SITE_URL: string = (import.meta.env.VITE_SITE_URL as string | undefined)?.replace(/\/+$/, '') || 'https://khobornaw.netlify.app';
export const SITE_NAME = 'খবরনাও';
export const SITE_TAGLINE = 'সর্বশেষ বাংলাদেশ ও বিশ্বের খবর, ব্রেকিং নিউজ';
export const SITE_DESCRIPTION = 'খবরনাও – বাংলাদেশ ও বিশ্বের সর্বশেষ খবর, ব্রেকিং নিউজ। রাজনীতি, খেলা, অর্থনীতি, বিনোদন, প্রযুক্তি, চাকরির বিজ্ঞপ্তিসহ সব খবর পড়ুন সবার আগে।';
export const DEFAULT_OG_IMAGE = `${SITE_URL}/og-image.jpg`;

export function absoluteUrl(path: string): string {
  if (/^https?:\/\//i.test(path)) return path;
  return `${SITE_URL}${path.startsWith('/') ? path : `/${path}`}`;
}
