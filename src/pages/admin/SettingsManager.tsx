import React, { useState, useEffect } from 'react';
import { Save, Settings, Globe, Megaphone, BarChart3, Database } from 'lucide-react';
import { AdminLayout } from './AdminLayout';
import { Input, Textarea } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { useSiteStore } from '../../store/siteStore';
import { dataService } from '../../lib/mockData';
import { supabaseService } from '../../lib/supabaseService';
import type { SiteSettings } from '../../lib/supabase';
import toast from 'react-hot-toast';

export const SettingsManager: React.FC = () => {
  const { settings, setSettings } = useSiteStore();
  const [form, setForm] = useState({ ...settings });
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('general');

  useEffect(() => {
    let cancelled = false;
    (async () => {
      // Prefer Supabase (source of truth); fall back to the local cache.
      let loaded: Partial<SiteSettings> | null = null;
      try {
        const remote = await supabaseService.getSettings();
        if (remote && Object.keys(remote).length > 0) {
          loaded = remote as Partial<SiteSettings>;
        }
      } catch (err) {
        console.warn('Could not load settings from Supabase, using local cache:', err);
      }
      if (!loaded) {
        const stored = dataService.getSettings();
        if (stored) loaded = stored as Partial<SiteSettings>;
      }
      if (!cancelled && loaded) {
        const merged = { ...useSiteStore.getState().settings, ...loaded };
        setForm(merged);
        setSettings(merged);
      }
    })();
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSave = async () => {
    setLoading(true);
    try {
      const payload = form as unknown as Record<string, string>;
      await supabaseService.saveSettings(payload);
      dataService.saveSettings(payload);
      setSettings(form);
      toast.success('Settings saved!');
    } catch (err) {
      console.error('Failed to save settings to Supabase:', err);
      // Keep the local cache + in-memory store in sync so work isn't lost,
      // but be honest that the remote save failed.
      dataService.saveSettings(form as unknown as Record<string, string>);
      setSettings(form);
      toast.error('Saved locally, but failed to sync to the server. Check your connection and try again.');
    } finally {
      setLoading(false);
    }
  };

  const tabs = [
    { id: 'general', label: 'General', icon: Settings },
    { id: 'social', label: 'Social', icon: Globe },
    { id: 'ads', label: 'Ad Scripts', icon: Megaphone },
    { id: 'analytics', label: 'Analytics', icon: BarChart3 },
    { id: 'setup', label: 'Setup Guide', icon: Database },
  ];

  return (
    <AdminLayout>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-black text-white">Settings</h2>
          <p className="text-gray-400 text-sm">Configure your website settings</p>
        </div>
        <Button onClick={handleSave} loading={loading}>
          <Save size={16} /> Save Settings
        </Button>
      </div>

      <div className="flex gap-6 flex-col lg:flex-row">
        {/* Tabs Sidebar */}
        <div className="lg:w-48 flex-shrink-0">
          <div className="bg-gray-900 border border-gray-800 rounded-xl p-2 space-y-1 lg:sticky lg:top-20">
            {tabs.map(({ id, label, icon: Icon }) => (
              <button key={id} onClick={() => setActiveTab(id)}
                className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors text-left ${
                  activeTab === id ? 'bg-red-600 text-white' : 'text-gray-400 hover:text-white hover:bg-gray-800'
                }`}>
                <Icon size={16} />{label}
              </button>
            ))}
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 space-y-5">
          {activeTab === 'general' && (
            <div className="bg-gray-900 border border-gray-800 rounded-xl p-6 space-y-4">
              <h3 className="text-lg font-bold text-white mb-4">General Settings</h3>
              <Input label="Site Name" value={form.site_name}
                onChange={e => setForm(f => ({ ...f, site_name: e.target.value }))} placeholder="খবরনাও" />
              <Input label="Site Tagline" value={form.site_tagline}
                onChange={e => setForm(f => ({ ...f, site_tagline: e.target.value }))} placeholder="Latest Bangladesh & World News" />
              <Input label="Site Logo URL" value={form.site_logo}
                onChange={e => setForm(f => ({ ...f, site_logo: e.target.value }))} placeholder="https://..." />
              <Input label="Favicon URL" value={form.site_favicon}
                onChange={e => setForm(f => ({ ...f, site_favicon: e.target.value }))} placeholder="https://..." />
              <Input label="Contact Email" value={form.contact_email}
                onChange={e => setForm(f => ({ ...f, contact_email: e.target.value }))} placeholder="contact@newstoday.com" />
              <Textarea label="Footer Text" value={form.footer_text}
                onChange={e => setForm(f => ({ ...f, footer_text: e.target.value }))}
                placeholder="© 2025 খবরনাও. All rights reserved." rows={2} />
            </div>
          )}

          {activeTab === 'social' && (
            <div className="bg-gray-900 border border-gray-800 rounded-xl p-6 space-y-4">
              <h3 className="text-lg font-bold text-white mb-4">Social Media Links</h3>
              {[
                { key: 'social_facebook', label: 'Facebook URL', placeholder: 'https://facebook.com/yourpage' },
                { key: 'social_twitter', label: 'Twitter/X URL', placeholder: 'https://twitter.com/yourhandle' },
                { key: 'social_instagram', label: 'Instagram URL', placeholder: 'https://instagram.com/yourpage' },
                { key: 'social_youtube', label: 'YouTube URL', placeholder: 'https://youtube.com/yourchannel' },
              ].map(({ key, label, placeholder }) => (
                <Input key={key} label={label}
                  value={form[key as keyof typeof form] || ''}
                  onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))}
                  placeholder={placeholder} />
              ))}
            </div>
          )}

          {activeTab === 'ads' && (
            <div className="space-y-5">
              <div className="bg-blue-900/20 border border-blue-800/30 rounded-xl p-4">
                <p className="text-blue-300 text-sm">
                  💡 Use the <a href="/hexa-panel/ads" className="underline">Advertisement Manager</a> for per-placement ad codes.
                  These fields are for site-wide scripts (like AdSense verification).
                </p>
              </div>
              <div className="bg-gray-900 border border-gray-800 rounded-xl p-6 space-y-4">
                <h3 className="text-lg font-bold text-white mb-4">Ad Network Scripts</h3>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1.5">Google AdSense Script</label>
                  <textarea value={form.adsense_script}
                    onChange={e => setForm(f => ({ ...f, adsense_script: e.target.value }))}
                    placeholder='<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-XXXXXX" crossorigin="anonymous"></script>'
                    rows={4}
                    className="w-full bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-500 px-4 py-2.5 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-red-500 resize-y"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1.5">Adsterra Script</label>
                  <textarea value={form.adsterra_script}
                    onChange={e => setForm(f => ({ ...f, adsterra_script: e.target.value }))}
                    placeholder="<!-- Adsterra initialization script -->"
                    rows={4}
                    className="w-full bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-500 px-4 py-2.5 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-red-500 resize-y"
                  />
                </div>
              </div>
            </div>
          )}

          {activeTab === 'analytics' && (
            <div className="bg-gray-900 border border-gray-800 rounded-xl p-6 space-y-4">
              <h3 className="text-lg font-bold text-white mb-4">Analytics</h3>
              <Input label="Google Analytics ID" value={form.google_analytics_id}
                onChange={e => setForm(f => ({ ...f, google_analytics_id: e.target.value }))}
                placeholder="G-XXXXXXXXXX or UA-XXXXXX-X" />
              <div className="bg-gray-800 rounded-xl p-4">
                <h4 className="text-sm font-medium text-white mb-2">Setup Instructions</h4>
                <ol className="text-sm text-gray-400 space-y-2">
                  <li>1. Go to <a href="https://analytics.google.com" target="_blank" rel="noopener noreferrer" className="text-blue-400">analytics.google.com</a></li>
                  <li>2. Create or select your property</li>
                  <li>3. Copy your Measurement ID (starts with G-)</li>
                  <li>4. Paste it above and save settings</li>
                </ol>
              </div>
            </div>
          )}

          {activeTab === 'setup' && (
            <div className="space-y-5">
              {[
                {
                  title: '🔧 Supabase Setup',
                  color: 'border-green-800/30 bg-green-900/10',
                  content: [
                    '1. Go to supabase.com and create a free account',
                    '2. Create a new project',
                    '3. Go to Settings > API to get your URL and anon key',
                    '4. Create a .env file with VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY',
                    '5. Run the SQL schema in Supabase SQL Editor (see DATABASE.md)',
                    '6. Enable Row Level Security (RLS) for all tables',
                  ],
                },
                {
                  title: '🚀 Cloudflare Pages Deployment',
                  color: 'border-orange-800/30 bg-orange-900/10',
                  content: [
                    '1. Push your code to GitHub',
                    '2. Go to Cloudflare Dashboard > Pages',
                    '3. Connect your GitHub repository',
                    '4. Set build command: npm run build',
                    '5. Set output directory: dist',
                    '6. Add environment variables (VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY)',
                    '7. Deploy!',
                  ],
                },
                {
                  title: '💰 Google AdSense Setup',
                  color: 'border-blue-800/30 bg-blue-900/10',
                  content: [
                    '1. Apply at adsense.google.com',
                    '2. Wait for approval (1-2 weeks)',
                    '3. After approval, get your Publisher ID (ca-pub-XXXXX)',
                    '4. Paste the AdSense script in Settings > Ad Scripts',
                    '5. Add ad units in Advertisement Manager',
                  ],
                },
                {
                  title: '📱 Android App (Capacitor)',
                  color: 'border-purple-800/30 bg-purple-900/10',
                  content: [
                    '1. npm install @capacitor/core @capacitor/cli',
                    '2. npx cap init',
                    '3. npm run build',
                    '4. npx cap add android',
                    '5. npx cap sync',
                    '6. npx cap open android',
                    '7. Build and publish to Play Store',
                  ],
                },
              ].map(section => (
                <div key={section.title} className={`border rounded-xl p-5 ${section.color}`}>
                  <h3 className="font-bold text-white mb-3">{section.title}</h3>
                  <ol className="space-y-1">
                    {section.content.map((step, i) => (
                      <li key={i} className="text-sm text-gray-300">{step}</li>
                    ))}
                  </ol>
                </div>
              ))}
            </div>
          )}

          <div className="flex justify-end">
            <Button onClick={handleSave} loading={loading} size="lg">
              <Save size={18} /> Save All Settings
            </Button>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
};
