import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { HelmetProvider } from 'react-helmet-async';

// Public Pages
import { HomePage } from './pages/public/HomePage';
import { NewsPage } from './pages/public/NewsPage';
import { ArticlePage } from './pages/public/ArticlePage';
import { SearchPage } from './pages/public/SearchPage';
import { CategoryPage } from './pages/public/CategoryPage';
import { JobsPage, JobsRunningPage, JobDetailPage } from './pages/public/JobsPage';
import { AboutPage, ContactPage, PrivacyPage, DmcaPage } from './pages/public/StaticPages';
import { NotFoundPage } from './pages/public/NotFoundPage';

// Admin Pages
import { AdminLogin } from './pages/admin/AdminLogin';
import { Dashboard } from './pages/admin/Dashboard';
import { NewsManager } from './pages/admin/NewsManager';
import { JobsManager } from './pages/admin/JobsManager';
import { CategoryManager } from './pages/admin/CategoryManager';
import { AdsManager } from './pages/admin/AdsManager';
import { CommentsManager } from './pages/admin/CommentsManager';
import { Analytics } from './pages/admin/Analytics';
import { SettingsManager } from './pages/admin/SettingsManager';
import { useAuthStore } from './store/authStore';
import { useSiteStore } from './store/siteStore';
import { supabaseService } from './lib/supabaseService';
import { SiteScripts } from './components/shared/SiteScripts';
import type { SiteSettings } from './lib/supabase';

const AdminGuard: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, isAdmin, loading } = useAuthStore();
  if (loading) return <LoadingScreen />;
  if (!user) return <Navigate to="/hexa-panel/login" replace />;
  if (!isAdmin) return <Navigate to="/" replace />;
  return <>{children}</>;
};

const LoadingScreen = () => (
    <div className="min-h-screen bg-gray-950 flex items-center justify-center">
      <p className="text-gray-400 text-sm">Checking access...</p>
    </div>
);

function App() {
  const { initialize, loading } = useAuthStore();

  useEffect(() => {
    void initialize();
  }, [initialize]);

  // Load site settings (name, socials, ad/analytics scripts, …) from
  // Supabase once at startup. Fire-and-forget: never blocks rendering and
  // any failure just leaves the built-in defaults in place.
  useEffect(() => {
    let cancelled = false;
    supabaseService
      .getSettings()
      .then((remote) => {
        if (!cancelled && remote && Object.keys(remote).length > 0) {
          useSiteStore.getState().setSettings(remote as Partial<SiteSettings>);
        }
      })
      .catch((err) => {
        console.warn('Site settings unavailable, using defaults:', err);
      });
    return () => { cancelled = true; };
  }, []);

  if (loading) return <LoadingScreen />;

  return (
    <HelmetProvider>
      <BrowserRouter>
        <SiteScripts />
        <Toaster
          position="top-right"
          toastOptions={{
            style: {
              background: '#1f2937',
              color: '#fff',
              border: '1px solid #374151',
            },
            success: { iconTheme: { primary: '#10b981', secondary: '#fff' } },
            error: { iconTheme: { primary: '#ef4444', secondary: '#fff' } },
          }}
        />
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<HomePage />} />
          <Route path="/news" element={<NewsPage />} />
          <Route path="/news/:slug" element={<ArticlePage />} />
          <Route path="/search" element={<SearchPage />} />
          <Route path="/category/:slug" element={<CategoryPage />} />
          <Route path="/jobs" element={<JobsPage />} />
          <Route path="/jobs/running" element={<JobsRunningPage />} />
          <Route path="/jobs/:slug" element={<JobDetailPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/privacy" element={<PrivacyPage />} />
          <Route path="/dmca" element={<DmcaPage />} />

          {/* Admin Routes */}
          <Route path="/hexa-panel/login" element={<AdminLogin />} />
          <Route path="/hexa-panel" element={<AdminGuard><Dashboard /></AdminGuard>} />
          <Route path="/hexa-panel/posts" element={<AdminGuard><NewsManager /></AdminGuard>} />
          <Route path="/hexa-panel/posts/new" element={<AdminGuard><NewsManager /></AdminGuard>} />
          <Route path="/hexa-panel/news" element={<AdminGuard><NewsManager /></AdminGuard>} />
          <Route path="/hexa-panel/categories" element={<AdminGuard><CategoryManager /></AdminGuard>} />
          <Route path="/hexa-panel/jobs" element={<AdminGuard><JobsManager /></AdminGuard>} />
          <Route path="/hexa-panel/ads" element={<AdminGuard><AdsManager /></AdminGuard>} />
          <Route path="/hexa-panel/comments" element={<AdminGuard><CommentsManager /></AdminGuard>} />
          <Route path="/hexa-panel/analytics" element={<AdminGuard><Analytics /></AdminGuard>} />
          <Route path="/hexa-panel/settings" element={<AdminGuard><SettingsManager /></AdminGuard>} />

          {/* Catch all */}
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </BrowserRouter>
    </HelmetProvider>
  );
}

export default App;
