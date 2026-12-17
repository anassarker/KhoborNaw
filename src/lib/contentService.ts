import { supabase, isSupabaseConfigured } from './supabase';
import type { Ad, Post } from './supabase';
import { mockPosts, mockAds } from './mockData';

async function withFallback<T>(fn: () => Promise<T[]>, fallback: T[]): Promise<T[]> {
  if (!isSupabaseConfigured) return fallback;
  try {
    const data = await fn();
    return data.length > 0 ? data : fallback;
  } catch (err) {
    console.warn('Supabase unavailable, using demo data:', err);
    return fallback;
  }
}

export const contentService = {
  async getPosts(): Promise<Post[]> {
    return withFallback(async () => {
      const { data, error } = await supabase
        .from('posts').select('*').eq('status', 'published')
        .order('created_at', { ascending: false });
      if (error) throw error;
      return (data || []) as Post[];
    }, mockPosts.filter(p => p.status === 'published'));
  },

  // Lightweight latest-posts query for small lists (footer etc.): only the
  // fields those lists render, instead of every published post in full.
  async getLatestPosts(limit = 5): Promise<Post[]> {
    return withFallback(async () => {
      const { data, error } = await supabase
        .from('posts')
        .select('id, slug, title, featured_image, created_at')
        .eq('status', 'published')
        .order('created_at', { ascending: false })
        .limit(limit);
      if (error) throw error;
      return (data || []) as Post[];
    }, mockPosts.filter(p => p.status === 'published').slice(0, limit));
  },

  async getAds(position?: Ad['position']): Promise<Ad[]> {
    const fallback = position ? mockAds.filter(a => a.position === position && a.is_active) : mockAds;
    return withFallback(async () => {
      let query = supabase.from('ads').select('*').order('created_at', { ascending: false });
      if (position) query = query.eq('position', position).eq('is_active', true);
      const { data, error } = await query;
      if (error) throw error;
      return (data || []) as Ad[];
    }, fallback);
  },

  async createAd(ad: Omit<Ad, 'id' | 'created_at'>): Promise<Ad> {
    const { data, error } = await supabase.from('ads').insert(ad).select().single();
    if (error) throw error;
    return data as Ad;
  },

  async updateAd(id: string, ad: Partial<Ad>): Promise<Ad> {
    const { data, error } = await supabase.from('ads').update(ad).eq('id', id).select().single();
    if (error) throw error;
    return data as Ad;
  },

  async deleteAd(id: string): Promise<void> {
    const { error } = await supabase.from('ads').delete().eq('id', id);
    if (error) throw error;
  },
};
