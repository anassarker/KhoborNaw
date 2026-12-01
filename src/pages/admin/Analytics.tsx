import React, { useEffect, useState } from 'react';
import { Eye, Newspaper, TrendingUp, BarChart3, Zap, Star } from 'lucide-react';
import { AdminLayout } from './AdminLayout';
import { supabaseService } from '../../lib/supabaseService';
import { contentService } from '../../lib/contentService';
import type { Post } from '../../lib/supabase';

export const Analytics: React.FC = () => {
  const [articles, setArticles] = useState<Post[]>([]);

  useEffect(() => {
    (async () => {
      try {
        const all = (await supabaseService.getPosts()) ?? [];
        setArticles([...all].sort((a, b) => (b.views ?? 0) - (a.views ?? 0)));
      } catch (err) {
        console.warn('Could not load all articles, falling back to published only:', err);
        try {
          const published = (await contentService.getPosts()) ?? [];
          setArticles([...published].sort((a, b) => (b.views ?? 0) - (a.views ?? 0)));
        } catch {
          setArticles([]);
        }
      }
    })();
  }, []);

  const totalViews = articles.reduce((a, p) => a + (p.views ?? 0), 0);
  const publishedCount = articles.filter(p => p.status === 'published').length;
  const breakingCount = articles.filter(p => p.is_breaking).length;
  const avgViews = articles.length > 0 ? Math.round(totalViews / articles.length) : 0;

  const statCards = [
    { label: 'Total Views', value: totalViews.toLocaleString(), icon: Eye, color: 'blue' },
    { label: 'Articles', value: articles.length.toLocaleString(), icon: Newspaper, color: 'red' },
    { label: 'Published Articles', value: publishedCount.toLocaleString(), icon: TrendingUp, color: 'purple' },
    { label: 'Avg Views / Article', value: avgViews.toLocaleString(), icon: BarChart3, color: 'yellow' },
  ];

  const colorMap: Record<string, string> = {
    blue: 'bg-blue-600/20 text-blue-400',
    red: 'bg-red-600/20 text-red-400',
    purple: 'bg-purple-600/20 text-purple-400',
    yellow: 'bg-yellow-600/20 text-yellow-400',
  };

  const maxViews = Math.max(...articles.map(p => p.views ?? 0), 1);

  return (
    <AdminLayout>
      <div className="mb-6">
        <h2 className="text-2xl font-black text-white">Analytics</h2>
        <p className="text-gray-400 text-sm">Performance overview of your news articles</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {statCards.map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="bg-gray-900 border border-gray-800 rounded-xl p-5">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 ${colorMap[color]}`}>
              <Icon size={18} />
            </div>
            <div className="text-2xl font-black text-white mb-0.5">{value}</div>
            <div className="text-xs text-gray-500">{label}</div>
          </div>
        ))}
      </div>

      {/* Top Articles */}
      <div className="bg-gray-900 border border-gray-800 rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-800 flex items-center gap-2">
          <TrendingUp size={16} className="text-red-400" />
          <h3 className="font-semibold text-white">Top Articles by Views</h3>
        </div>
        <div className="p-5 space-y-4">
          {articles.slice(0, 10).map((post, idx) => (
            <div key={post.id}>
              <div className="flex items-center justify-between mb-1.5">
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="text-xs font-bold text-gray-600 w-5">{idx + 1}</span>
                  {post.featured_image && (
                    <img src={post.featured_image} alt="" className="w-10 h-7 object-cover rounded flex-shrink-0" />
                  )}
                  <span className="text-sm text-white truncate max-w-[220px]">{post.title}</span>
                  {post.is_breaking && (
                    <span className="inline-flex items-center gap-1 text-[10px] font-bold px-1.5 py-0.5 rounded bg-red-600 text-white flex-shrink-0"><Zap size={9} /> BREAKING</span>
                  )}
                  {post.is_featured && (
                    <span className="inline-flex items-center gap-1 text-[10px] font-bold px-1.5 py-0.5 rounded bg-amber-500 text-gray-950 flex-shrink-0"><Star size={9} /> FEATURED</span>
                  )}
                </div>
                <span className="text-xs text-gray-400 font-medium flex-shrink-0">{(post.views ?? 0).toLocaleString()} views</span>
              </div>
              <div className="h-1.5 bg-gray-800 rounded-full ml-[26px] overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-red-600 to-orange-500 rounded-full"
                  style={{ width: `${((post.views ?? 0) / maxViews) * 100}%` }}
                />
              </div>
            </div>
          ))}
          {articles.length === 0 && (
            <p className="text-sm text-gray-500 text-center py-4">No articles yet.</p>
          )}
        </div>
      </div>

      {/* Content Distribution */}
      <div className="mt-6 bg-gray-900 border border-gray-800 rounded-xl p-6">
        <h3 className="font-semibold text-white mb-4">Content by Status</h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            { label: 'Published Articles', count: publishedCount, color: 'text-green-400' },
            { label: 'Draft Articles', count: articles.filter(p => p.status === 'draft').length, color: 'text-gray-400' },
            { label: 'Breaking News', count: breakingCount, color: 'text-red-400' },
            { label: 'Featured / Top Stories', count: articles.filter(p => p.is_featured).length, color: 'text-amber-400' },
          ].map(item => (
            <div key={item.label} className="text-center p-4 bg-gray-800 rounded-xl">
              <div className={`text-3xl font-black ${item.color} mb-1`}>{item.count}</div>
              <div className="text-xs text-gray-500">{item.label}</div>
            </div>
          ))}
        </div>
      </div>
    </AdminLayout>
  );
};
