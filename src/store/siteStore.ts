import { create } from 'zustand';
import type { SiteSettings } from '../lib/supabase';

interface SiteState {
  settings: SiteSettings;
  setSettings: (settings: Partial<SiteSettings>) => void;
}

const defaultSettings: SiteSettings = {
  site_name: 'খবরনাও',
  site_tagline: 'Latest Bangladesh & World News, Breaking Stories',
  site_logo: '',
  site_favicon: '',
  footer_text: '© 2025 খবরনাও. All rights reserved.',
  google_analytics_id: '',
  adsterra_script: '',
  adsense_script: '',
  social_facebook: '',
  social_twitter: '',
  social_instagram: '',
  social_youtube: '',
  contact_email: 'contact@newstoday.com',
};

export const useSiteStore = create<SiteState>((set) => ({
  settings: defaultSettings,
  setSettings: (newSettings) =>
    set((state) => ({ settings: { ...state.settings, ...newSettings } })),
}));
