import { supabase, isSupabaseConfigured } from './supabase';
import type { Category, Job, Post } from './supabase';
import { mockCategories } from './mockData';

export const supabaseService = {
  async getPosts(): Promise<Post[]> {
    const { data, error } = await supabase.from('posts').select('*').order('created_at', { ascending: false });
    if (error) throw error;
    return data as Post[];
  },
  async createPost(post: Omit<Post, 'id' | 'created_at' | 'updated_at'>): Promise<Post> {
    const { data, error } = await supabase.from('posts').insert(post).select().single();
    if (error) throw error;
    return data as Post;
  },
  async updatePost(id: string, post: Partial<Post>): Promise<Post> {
    const { data, error } = await supabase.from('posts').update(post).eq('id', id).select().single();
    if (error) throw error;
    return data as Post;
  },
  async deletePost(id: string): Promise<void> {
    const { error } = await supabase.from('posts').delete().eq('id', id);
    if (error) throw error;
  },
  async getCategories(): Promise<Category[]> {
    // Public read path: fall back to demo categories so navigation/pages never break.
    if (!isSupabaseConfigured) return mockCategories;
    try {
      const { data, error } = await supabase.from('categories').select('*').order('name');
      if (error) throw error;
      return data && data.length > 0 ? (data as Category[]) : mockCategories;
    } catch (err) {
      console.warn('Supabase categories unavailable, using demo data:', err);
      return mockCategories;
    }
  },
  async createCategory(category: Omit<Category, 'id' | 'created_at' | 'post_count'>): Promise<Category> {
    const { data, error } = await supabase.from('categories').insert(category).select().single();
    if (error) throw error;
    return data as Category;
  },
  async updateCategory(id: string, category: Partial<Omit<Category, 'id' | 'created_at'>>): Promise<Category> {
    const { data, error } = await supabase.from('categories').update(category).eq('id', id).select().single();
    if (error) throw error;
    return data as Category;
  },
  async deleteCategory(id: string): Promise<void> {
    const { error } = await supabase.from('categories').delete().eq('id', id);
    if (error) throw error;
  },
  async getJobs(publishedOnly = true): Promise<Job[]> {
    let query = supabase.from('jobs').select('*').order('deadline', { ascending: true });
    if (publishedOnly) {
      // Public list hides expired circulars (deadline before today, Asia/Dhaka).
      const today = new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Dhaka' });
      query = query.eq('status', 'published').gte('deadline', today);
    }
    const { data, error } = await query;
    if (error) throw error;
    return data as Job[];
  },
  async getJobBySlug(slug: string): Promise<Job | null> {
    const { data, error } = await supabase.from('jobs').select('*').eq('slug', slug).eq('status', 'published').maybeSingle();
    if (error) throw error;
    return data as Job | null;
  },
  async createJob(job: Omit<Job, 'id' | 'created_at'>): Promise<Job> {
    const { data, error } = await supabase.from('jobs').insert(job).select().single();
    if (error) throw error;
    return data as Job;
  },
  async updateJob(id: string, job: Partial<Job>): Promise<Job> {
    const { data, error } = await supabase.from('jobs').update(job).eq('id', id).select().single();
    if (error) throw error;
    return data as Job;
  },
  async deleteJob(id: string): Promise<void> {
    const { error } = await supabase.from('jobs').delete().eq('id', id);
    if (error) throw error;
  },
  async getSettings(): Promise<Record<string, string>> {
    const { data, error } = await supabase.from('settings').select('*');
    if (error) throw error;
    return Object.fromEntries((data ?? []).map(({ key, value }) => [key, value]));
  },
  async saveSettings(settings: Record<string, string>): Promise<void> {
    const rows = Object.entries(settings).map(([key, value]) => ({ key, value: String(value ?? '') }));
    const { error } = await supabase.from('settings').upsert(rows, { onConflict: 'key' });
    if (error) throw error;
  },
};
