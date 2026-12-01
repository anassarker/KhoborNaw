import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Newspaper, LayoutDashboard, Tag, Megaphone, Briefcase,
  Settings, LogOut, Menu, ChevronRight, MessageCircle,
  BarChart3, Users, Globe
} from 'lucide-react';
import { useAuthStore } from '../../store/authStore';
import { Seo } from '../../components/shared/Seo';

interface AdminLayoutProps {
  children: React.ReactNode;
}

const navItems = [
  { icon: LayoutDashboard, label: 'Dashboard', href: '/hexa-panel' },
  { icon: Newspaper, label: 'News', href: '/hexa-panel/posts' },
  { icon: Briefcase, label: 'Job Circulars', href: '/hexa-panel/jobs' },
  { icon: Tag, label: 'Categories', href: '/hexa-panel/categories' },
  { icon: MessageCircle, label: 'Comments', href: '/hexa-panel/comments' },
  { icon: Megaphone, label: 'Ads', href: '/hexa-panel/ads' },
  { icon: BarChart3, label: 'Analytics', href: '/hexa-panel/analytics' },
  { icon: Settings, label: 'Settings', href: '/hexa-panel/settings' },
];

export const AdminLayout: React.FC<AdminLayoutProps> = ({ children }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { signOut, user } = useAuthStore();

  const handleSignOut = async () => {
    await signOut();
    navigate('/hexa-panel/login');
  };

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className="p-5 border-b border-gray-800">
        <Link to="/" className="flex items-center gap-2.5">
          <div className="w-9 h-9 bg-red-600 rounded-xl flex items-center justify-center shadow-lg shadow-red-900/40">
            <Newspaper size={18} className="text-white" />
          </div>
          <div>
            <span className="text-base font-bold text-white">খবরনাও</span>
            <p className="text-xs text-gray-500">Admin Panel</p>
          </div>
        </Link>
      </div>

      {/* Nav */}
      <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
        {navItems.map(({ icon: Icon, label, href }) => {
          const isActive = location.pathname === href || (href !== '/hexa-panel' && location.pathname.startsWith(href));
          return (
            <Link
              key={href}
              to={href}
              onClick={() => setSidebarOpen(false)}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all group ${
                isActive
                  ? 'bg-red-600 text-white shadow-lg shadow-red-900/30'
                  : 'text-gray-400 hover:text-white hover:bg-gray-800'
              }`}
            >
              <Icon size={17} />
              <span className="flex-1">{label}</span>
              {isActive && <ChevronRight size={14} />}
            </Link>
          );
        })}
      </nav>

      {/* User */}
      <div className="p-4 border-t border-gray-800">
        <div className="flex items-center gap-3 p-3 bg-gray-800 rounded-xl mb-3">
          <div className="w-8 h-8 bg-red-600 rounded-lg flex items-center justify-center">
            <Users size={16} className="text-white" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-white truncate">Administrator</p>
            <p className="text-xs text-gray-500 truncate">{user?.email ?? ''}</p>
          </div>
        </div>
        <button
          onClick={handleSignOut}
          className="w-full flex items-center gap-2 px-3 py-2 text-sm text-gray-400 hover:text-red-400 hover:bg-red-900/20 rounded-lg transition-colors"
        >
          <LogOut size={15} />
          Sign Out
        </button>
        <Link
          to="/"
          className="mt-1 w-full flex items-center gap-2 px-3 py-2 text-sm text-gray-400 hover:text-white hover:bg-gray-800 rounded-lg transition-colors"
        >
          <Globe size={15} />
          View Website
        </Link>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-950 flex">
      <Seo title="Admin" description="খবরনাও admin dashboard." noindex />
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex flex-col w-64 bg-gray-900 border-r border-gray-800 fixed top-0 left-0 h-screen z-30">
        <SidebarContent />
      </aside>

      {/* Mobile Sidebar */}
      {sidebarOpen && (
        <>
          <div className="fixed inset-0 bg-black/60 z-40 lg:hidden" onClick={() => setSidebarOpen(false)} />
          <aside className="fixed left-0 top-0 h-full w-64 bg-gray-900 border-r border-gray-800 z-50 lg:hidden">
            <SidebarContent />
          </aside>
        </>
      )}

      {/* Main */}
      <main className="flex-1 lg:ml-64">
        {/* Top Bar */}
        <div className="sticky top-0 z-20 bg-gray-950/95 backdrop-blur-sm border-b border-gray-800 px-4 sm:px-6 h-16 flex items-center gap-4">
          <button
            onClick={() => setSidebarOpen(true)}
            className="lg:hidden p-2 rounded-lg text-gray-400 hover:text-white hover:bg-gray-800 transition-colors"
          >
            <Menu size={20} />
          </button>
          <div className="flex-1">
            <h1 className="text-base font-semibold text-white">
              {navItems.find(n => n.href === location.pathname || (n.href !== '/hexa-panel' && location.pathname.startsWith(n.href)))?.label || 'Dashboard'}
            </h1>
          </div>
          <Link to="/" className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 text-xs text-gray-400 hover:text-white border border-gray-700 hover:border-gray-600 rounded-lg transition-colors">
            <Globe size={13} /> View Site
          </Link>
        </div>

        {/* Page Content */}
        <div className="p-4 sm:p-6">
          {children}
        </div>
      </main>
    </div>
  );
};
