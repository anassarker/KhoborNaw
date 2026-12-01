import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Newspaper, Eye, Tag, TrendingUp, Plus, Clock, MessageCircle, CheckCircle2, FileEdit, Zap, Star } from 'lucide-react';
import { AdminLayout } from './AdminLayout';
import { supabaseService } from '../../lib/supabaseService';
import { contentService } from '../../lib/contentService';
import { commentService } from '../../lib/commentService';
import type { Post } from '../../lib/supabase';
import { format } from 'date-fns';

export const Dashboard: React.FC = () => {
  const [articles, setArticles] = useState<Post[]>([]);
  const [stats, setStats] = useState({
    totalArticles: 0,
    published: 0,
    drafts: 0,
    totalCategories: 0,
    pendingComments: 0,
    totalViews: 0,
  });

  useEffect(() => {
    (async () => {
      // supabaseService.getPosts() returns ALL articles (drafts included);
      // contentService.getPosts() returns published only, so it is just a fallback.
      let all: Post[] = [];
      try {
        all = (await supabaseService.getPosts()) ?? [];
      } catch (err) {
        console.warn('Could not load all articles, falling back to published only:', err);
        try {
          all = (await contentService.getPosts()) ?? [];
        } catch {
          all = [];
        }
      }

      let categoryCount = 0;
      try {
        categoryCount = ((await supabaseService.getCategories()) ?? []).length;
      } catch {
        categoryCount = 0;
      }

      let pending = 0;
      try {
        const comments = (await commentService.getAllComments()) ?? [];
        pending = comments.filter(c => !c.is_approved).length;
      } catch {
        pending = 0;
      }

      const safe = all.filter(Boolean);
      setArticles([...safe].sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()).slice(0, 5));
      setStats({
        totalArticles: safe.length,
        published: safe.filter(p => p.status === 'published').length,
        drafts: safe.filter(p => p.status === 'draft').length,
        totalCategories: categoryCount,
        pendingComments: pending,
        totalViews: safe.reduce((acc, p) => acc + (p.views ?? 0), 0),
      });
    })();
  }, []);

  const statCards = [
    { label: 'Total Articles', value: stats.totalArticles, icon: Newspaper, color: 'red', link: '/hexa-panel/posts' },
    { label: 'Published', value: stats.published, icon: CheckCircle2, color: 'green', link: '/hexa-panel/posts' },
    { label: 'Drafts', value: stats.drafts, icon: FileEdit, color: 'purple', link: '/hexa-panel/posts' },
    { label: 'Categories', value: stats.totalCategories, icon: Tag, color: 'orange', link: '/hexa-panel/categories' },
    { label: 'Comments (pending)', value: stats.pendingComments, icon: MessageCircle, color: 'pink', link: '/hexa-panel/comments' },
    { label: 'Total Views', value: stats.totalViews.toLocaleString(), icon: Eye, color: 'blue', link: '/hexa-panel/analytics' },
  ];

  const colorMap: Record<string, string> = {
    red: 'bg-red-600/20 text-red-400',
    purple: 'bg-purple-600/20 text-purple-400',
    blue: 'bg-blue-600/20 text-blue-400',
    green: 'bg-green-600/20 text-green-400',
    orange: 'bg-orange-600/20 text-orange-400',
    pink: 'bg-pink-600/20 text-pink-400',
  };

  const topArticles = [...articles].sort((a, b) => (b.views ?? 0) - (a.views ?? 0)).slice(0, 5);
  const maxViews = Math.max(...topArticles.map(p => p.views ?? 0), 1);

  return (
    <AdminLayout>
      {/* Welcome */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-black text-white">Dashboard</h2>
          <p className="text-gray-400 text-sm mt-0.5">Welcome back! Here's what's happening on খবরনাও.</p>
        </div>
        <Link to="/hexa-panel/posts" className="flex items-center gap-1.5 px-3 py-2 bg-red-600 hover:bg-red-700 text-white text-sm font-medium rounded-lg transition-colors">
          <Plus size={15} /> New Article
        </Link>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 mb-8">
        {statCards.map(({ label, value, icon: Icon, color, link }) => (
          <Link
            key={label}
            to={link}
            className="bg-gray-900 border border-gray-800 hover:border-gray-700 rounded-xl p-4 transition-all hover:shadow-lg hover:shadow-black/20 group"
          >
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 ${colorMap[color]}`}>
              <Icon size={18} />
            </div>
            <div className="text-2xl font-black text-white mb-0.5 group-hover:text-red-400 transition-colors">{value}</div>
            <div className="text-xs text-gray-500">{label}</div>
          </Link>
        ))}
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-8">
        {[
          { label: 'New Article', href: '/hexa-panel/posts', icon: Newspaper, color: 'bg-red-600 hover:bg-red-700' },
          { label: 'Add Category', href: '/hexa-panel/categories', icon: Tag, color: 'bg-green-600 hover:bg-green-700' },
          { label: 'Review Comments', href: '/hexa-panel/comments', icon: MessageCircle, color: 'bg-pink-600 hover:bg-pink-700' },
          { label: 'View Analytics', href: '/hexa-panel/analytics', icon: TrendingUp, color: 'bg-blue-600 hover:bg-blue-700' },
        ].map(({ label, href, icon: Icon, color }) => (
          <Link
            key={label}
            to={href}
            className={`${color} text-white rounded-xl p-4 flex flex-col items-center justify-center gap-2 transition-colors text-center`}
          >
            <Icon size={20} />
            <span className="text-sm font-medium">{label}</span>
          </Link>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Articles */}
        <div className="bg-gray-900 border border-gray-800 rounded-xl overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4 border-b border-gray-800">
            <h3 className="font-semibold text-white flex items-center gap-2">
              <Newspaper size={16} className="text-red-400" /> Recent Articles
            </h3>
            <Link to="/hexa-panel/posts" className="text-xs text-red-400 hover:text-red-300">View All</Link>
          </div>
          <div className="divide-y divide-gray-800">
            {articles.map((post) => (
              <div key={post.id} className="flex items-start gap-3 px-5 py-3 hover:bg-gray-800/50 transition-colors">
                {post.featured_image && (
                  <img src={post.featured_image} alt={post.title} className="w-12 h-8 object-cover rounded flex-shrink-0 mt-0.5" />
                )}
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-white truncate">{post.title}</p>
                  <div className="flex items-center gap-2 mt-0.5 flex-wrap">
                    <span className="flex items-center gap-1 text-xs text-gray-500">
                      <Clock size={10} />{post.created_at ? format(new Date(post.created_at), 'MMM dd') : ''}
                    </span>
                    <span className="flex items-center gap-1 text-xs text-gray-500">
                      <Eye size={10} />{(post.views ?? 0).toLocaleString()}
                    </span>
                    {post.is_breaking && (
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold px-1.5 py-0.5 rounded bg-red-600 text-white"><Zap size={9} /> BREAKING</span>
                    )}
                    {post.is_featured && (
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold px-1.5 py-0.5 rounded bg-amber-500 text-gray-950"><Star size={9} /> FEATURED</span>
                    )}
                  </div>
                </div>
                <span className={`text-xs px-2 py-0.5 rounded-full flex-shrink-0 ${post.status === 'published' ? 'bg-green-900/40 text-green-400' : 'bg-gray-700 text-gray-400'}`}>
                  {post.status}
                </span>
              </div>
            ))}
            {articles.length === 0 && (
              <p className="px-5 py-8 text-sm text-gray-500 text-center">No articles yet.</p>
            )}
          </div>
        </div>

        {/* Top Performing Articles */}
        <div className="bg-gray-900 border border-gray-800 rounded-xl overflow-hidden">
          <div className="flex items-center gap-2 px-5 py-4 border-b border-gray-800">
            <TrendingUp size={16} className="text-orange-400" />
            <h3 className="font-semibold text-white">Top Performing Articles</h3>
          </div>
          <div className="p-5">
            <div className="space-y-3">
              {topArticles.map((item, idx) => (
                <div key={item.id} className="flex items-center gap-4">
                  <span className="text-lg font-black text-gray-700 w-6 text-center">{idx + 1}</span>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm font-medium text-white truncate max-w-[60%]">{item.title}</span>
                      <span className="text-xs text-gray-400 flex items-center gap-1">
                        <Eye size={10} />{(item.views ?? 0).toLocaleString()}
                      </span>
                    </div>
                    <div className="h-1.5 bg-gray-800 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-red-600 to-orange-500 rounded-full"
                        style={{ width: `${((item.views ?? 0) / maxViews) * 100}%` }}
                      />
                    </div>
                  </div>
                </div>
              ))}
              {topArticles.length === 0 && (
                <p className="text-sm text-gray-500 text-center py-4">No article views yet.</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
};
