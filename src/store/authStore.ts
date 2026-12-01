import { create } from 'zustand';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import type { User } from '@supabase/supabase-js';

interface AuthState {
  user: User | null;
  isAdmin: boolean;
  loading: boolean;
  setUser: (user: User | null) => void;
  setLoading: (loading: boolean) => void;
  signIn: (email: string, password: string) => Promise<{ error: string | null; isAdmin: boolean }>;
  signOut: () => Promise<{ error: string | null }>;
  initialize: () => Promise<void>;
}

let authSubscription: ReturnType<typeof supabase.auth.onAuthStateChange>['data']['subscription'] | null = null;

async function loadRole(user: User | null): Promise<boolean> {
  if (!user) return false;
  const { data, error } = await supabase
    .from('profiles')
    .select('id, role')
    .eq('id', user.id)
    .maybeSingle();
  if (error) throw new Error(`Unable to verify your access level: ${error.message}`);
  if (!data) throw new Error('Your account profile is unavailable. Please contact an administrator.');
  return data?.role === 'admin';
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  isAdmin: false,
  loading: true,

  setUser: (user) => set({ user }),
  setLoading: (loading) => set({ loading }),

  signIn: async (email: string, password: string) => {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) return { error: error.message, isAdmin: false };
    try {
      const isAdmin = await loadRole(data.user);
      set({ user: data.user, isAdmin, loading: false });
      return isAdmin
        ? { error: null, isAdmin: true }
        : { error: 'This account is authenticated but is not authorized to access the admin panel.', isAdmin: false };
    } catch (roleError) {
      await supabase.auth.signOut();
      set({ user: null, isAdmin: false, loading: false });
      return { error: roleError instanceof Error ? roleError.message : 'Unable to verify administrator access.', isAdmin: false };
    }
  },

  signOut: async () => {
    const { error } = await supabase.auth.signOut();
    if (!error) set({ user: null, isAdmin: false });
    return { error: error?.message ?? null };
  },

  initialize: async () => {
    if (!isSupabaseConfigured) {
      set({ user: null, isAdmin: false, loading: false });
      return;
    }
    const { data: { session } } = await supabase.auth.getSession();
    const user = session?.user ?? null;
    try {
      set({ user, isAdmin: await loadRole(user), loading: false });
    } catch {
      set({ user: null, isAdmin: false, loading: false });
    }

    authSubscription?.unsubscribe();
    authSubscription = supabase.auth.onAuthStateChange(async (_event, nextSession) => {
      const nextUser = nextSession?.user ?? null;
      try {
        set({ user: nextUser, isAdmin: await loadRole(nextUser), loading: false });
      } catch {
        set({ user: null, isAdmin: false, loading: false });
      }
    }).data.subscription;
  },
}));
