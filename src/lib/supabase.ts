import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

/** True only when both Supabase env vars are present. Public pages fall back to demo data when false. */
export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

// Never throw at import time: use harmless placeholders when unconfigured so the
// app still renders (data services detect `isSupabaseConfigured` and use mock data).
export const supabase = createClient(
  supabaseUrl || 'https://placeholder.supabase.co',
  supabaseAnonKey || 'placeholder-anon-key',
);

export type Database = {
  public: {
    Tables: {
      posts: {
        Row: Post;
        Insert: Omit<Post, 'id' | 'created_at' | 'updated_at'>;
        Update: Partial<Omit<Post, 'id' | 'created_at'>>;
      };
      categories: {
        Row: Category;
        Insert: Omit<Category, 'id' | 'created_at'>;
        Update: Partial<Omit<Category, 'id' | 'created_at'>>;
      };
      ads: {
        Row: Ad;
        Insert: Omit<Ad, 'id' | 'created_at'>;
        Update: Partial<Omit<Ad, 'id' | 'created_at'>>;
      };
      comments: {
        Row: Comment;
        Insert: Omit<Comment, 'id' | 'created_at'>;
        Update: Partial<Omit<Comment, 'id' | 'created_at'>>;
      };
      settings: {
        Row: Setting;
        Insert: Omit<Setting, 'id'>;
        Update: Partial<Omit<Setting, 'id'>>;
      };
    };
  };
};

export interface Post {
  id: string;
  title: string;
  slug: string;
  content: string;
  excerpt: string;
  featured_image: string;
  category_id: string;
  tags: string[];
  status: 'draft' | 'published';
  seo_title: string;
  seo_description: string;
  views: number;
  author_id: string;
  created_at: string;
  updated_at: string;
  type: 'blog';
  is_breaking: boolean;
  is_featured: boolean;
  category?: Category;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
  color: string;
  created_at: string;
  post_count?: number;
}

export interface Ad {
  id: string;
  name: string;
  code: string;
  position: 'header' | 'sidebar' | 'footer' | 'in-content';
  is_active: boolean;
  created_at: string;
}

export interface Comment {
  id: string;
  post_id?: string;
  author_name: string;
  author_email: string;
  content: string;
  is_approved: boolean;
  created_at: string;
}

export interface Setting {
  id: string;
  key: string;
  value: string;
}

export interface Job {
  id: string;
  title: string;
  organization: string;
  slug: string;
  description: string;
  total_posts: number | null;
  deadline: string;
  apply_url: string;
  details_url: string;
  status: 'draft' | 'published';
  created_at: string;
}

export interface SiteSettings {
  site_name: string;
  site_tagline: string;
  site_logo: string;
  site_favicon: string;
  footer_text: string;
  google_analytics_id: string;
  adsterra_script: string;
  adsense_script: string;
  social_facebook: string;
  social_twitter: string;
  social_instagram: string;
  social_youtube: string;
  contact_email: string;
}
