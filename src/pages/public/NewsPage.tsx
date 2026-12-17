import React, { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Newspaper, Search, CalendarDays, X } from 'lucide-react';
import { Navbar } from '../../components/layout/Navbar';
import { Footer } from '../../components/layout/Footer';
import { PostCard } from '../../components/shared/PostCard';
import { AdBanner } from '../../components/shared/AdBanner';
import { contentService } from '../../lib/contentService';
import { Seo } from '../../components/shared/Seo';
import { supabaseService } from '../../lib/supabaseService';
import type { Post, Category } from '../../lib/supabase';

/** YYYY-MM-DD of an instant in the Asia/Dhaka calendar. */
const dhakaDateStr = (d: Date): string =>
  new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Dhaka', year: 'numeric', month: '2-digit', day: '2-digit' }).format(d);

const todayDhaka = (): string => dhakaDateStr(new Date());
const yesterdayDhaka = (): string => dhakaDateStr(new Date(Date.now() - 24 * 60 * 60 * 1000));

/** Human label like "30 November 2026" for a YYYY-MM-DD Dhaka date. */
const dateLabel = (ymd: string): string =>
  new Date(`${ymd}T12:00:00+06:00`).toLocaleDateString('en-GB', { timeZone: 'Asia/Dhaka', day: 'numeric', month: 'long', year: 'numeric' });

export const NewsPage: React.FC = () => {
  const [posts, setPosts] = useState<Post[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [searchParams, setSearchParams] = useSearchParams();
  const selectedDate = searchParams.get('date') ?? '';

  const pickDate = (ymd: string) => {
    const next = new URLSearchParams(searchParams);
    if (ymd) next.set('date', ymd); else next.delete('date');
    setSearchParams(next, { preventScrollReset: true });
  };

  useEffect(() => {
    setLoading(true);
    void Promise.all([contentService.getPosts(), supabaseService.getCategories()])
      .then(([postData, categoryData]) => {
        setPosts(postData);
        setCategories(categoryData);
      })
      .finally(() => setLoading(false));
  }, []);

  const q = searchQuery.trim().toLowerCase();
  const filtered = posts.filter(p => {
    if (selectedDate && dhakaDateStr(new Date(p.created_at)) !== selectedDate) return false;
    if (selectedCategory !== 'all' && p.category_id !== selectedCategory) return false;
    if (q) {
      const inTitle = (p.title ?? '').toLowerCase().includes(q);
      const inExcerpt = (p.excerpt ?? '').toLowerCase().includes(q);
      const inTags = (p.tags ?? []).some(t => (t ?? '').toLowerCase().includes(q));
      if (!inTitle && !inExcerpt && !inTags) return false;
    }
    return true;
  });

  const featuredPost = filtered[0];
  const restPosts = filtered.slice(1);

  return (
    <div className="min-h-screen bg-gray-950">
      <Seo title="Latest News" description="The latest news and top stories from খবরনাও, Bangladesh, politics, sports, international, business and entertainment coverage." path="/news" />
      <Navbar />

      <div className="pt-16">
        <div className="bg-gradient-to-b from-gray-900 to-gray-950 py-12">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 bg-red-600 rounded-xl flex items-center justify-center">
                <Newspaper size={20} className="text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-black text-white">Latest News</h1>
                <p className="text-gray-400 text-sm">Top stories, breaking news &amp; in-depth reporting</p>
              </div>
            </div>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <AdBanner position="header" className="mb-6" />

          {/* Search & Filter */}
          <div className="flex flex-col sm:flex-row gap-4 mb-6">
            <div className="relative flex-1">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search news..."
                className="w-full bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-500 pl-9 pr-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-red-500"
              />
            </div>
          </div>

          {/* Date Archive */}
          <div className="flex flex-wrap items-center gap-2 mb-6">
            <span className="flex items-center gap-1.5 text-sm text-gray-400 mr-1">
              <CalendarDays size={16} className="text-red-500" /> তারিখের খবর:
            </span>
            <button
              onClick={() => pickDate(todayDhaka())}
              className={`px-3.5 py-1.5 rounded-full text-sm font-medium transition-colors ${selectedDate === todayDhaka() ? 'bg-red-600 text-white' : 'bg-gray-800 text-gray-400 hover:text-white'}`}
            >
              আজ
            </button>
            <button
              onClick={() => pickDate(yesterdayDhaka())}
              className={`px-3.5 py-1.5 rounded-full text-sm font-medium transition-colors ${selectedDate === yesterdayDhaka() ? 'bg-red-600 text-white' : 'bg-gray-800 text-gray-400 hover:text-white'}`}
            >
              গতকাল
            </button>
            <input
              type="date"
              value={selectedDate}
              max={todayDhaka()}
              onChange={(e) => pickDate(e.target.value)}
              className="bg-gray-800 border border-gray-700 rounded-lg text-white px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-red-500 [color-scheme:dark]"
              aria-label="Pick a date to see that day's news"
            />
            {selectedDate && (
              <>
                <span className="text-sm text-gray-300">{dateLabel(selectedDate)} · {filtered.length}টি খবর</span>
                <button
                  onClick={() => pickDate('')}
                  className="flex items-center gap-1 px-3 py-1.5 rounded-full text-sm font-medium bg-gray-800 text-gray-400 hover:text-white transition-colors"
                >
                  <X size={14} /> সব তারিখ
                </button>
              </>
            )}
          </div>

          {/* Category Pills */}
          <div className="flex items-center gap-2 overflow-x-auto pb-2 mb-8 scrollbar-none">
            <button
              onClick={() => setSelectedCategory('all')}
              className={`flex-shrink-0 px-4 py-1.5 rounded-full text-sm font-medium transition-colors ${selectedCategory === 'all' ? 'bg-red-600 text-white' : 'bg-gray-800 text-gray-400 hover:text-white'}`}
            >
              All News
            </button>
            {categories.map(cat => (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`flex-shrink-0 px-4 py-1.5 rounded-full text-sm font-medium transition-all ${selectedCategory === cat.id ? 'text-white' : 'bg-gray-800 text-gray-400 hover:text-white'}`}
                style={selectedCategory === cat.id ? { backgroundColor: cat.color } : {}}
              >
                {cat.name}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Articles */}
            <div className="lg:col-span-2">
              {loading ? (
                <div className="text-center py-20">
                  <Newspaper size={48} className="text-gray-700 mx-auto mb-4" />
                  <p className="text-gray-400">Loading news...</p>
                </div>
              ) : (
                <>
                  {featuredPost && (
                    <div className="mb-6">
                      <PostCard post={featuredPost} featured />
                    </div>
                  )}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    {restPosts.map((post, idx) => (
                      <React.Fragment key={post.id}>
                        <PostCard post={post} />
                        {(idx + 1) % 6 === 0 && (
                          <div className="col-span-2">
                            <AdBanner position="in-content" />
                          </div>
                        )}
                      </React.Fragment>
                    ))}
                  </div>
                  {filtered.length === 0 && (
                    <div className="text-center py-20">
                      <Newspaper size={48} className="text-gray-700 mx-auto mb-4" />
                      <p className="text-gray-400">{selectedDate ? `এই তারিখে কোনো খবর পাওয়া যায়নি (${dateLabel(selectedDate)})` : 'No articles found'}</p>
                    </div>
                  )}
                </>
              )}
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              <AdBanner position="sidebar" />

              <div className="bg-gray-900 border border-gray-800 rounded-xl p-5">
                <h3 className="font-semibold text-white mb-4">Categories</h3>
                <div className="space-y-2">
                  {categories.map(cat => (
                    <button
                      key={cat.id}
                      onClick={() => setSelectedCategory(cat.id)}
                      className="w-full flex items-center justify-between p-2.5 rounded-lg hover:bg-gray-800 transition-colors group text-left"
                    >
                      <div className="flex items-center gap-2.5">
                        <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: cat.color }} />
                        <span className="text-sm text-gray-400 group-hover:text-white">{cat.name}</span>
                      </div>
                      <span className="text-xs text-gray-600 group-hover:text-gray-400">{cat.post_count || 0}</span>
                    </button>
                  ))}
                  <Link
                    to="/jobs"
                    className="w-full flex items-center justify-between p-2.5 rounded-lg hover:bg-gray-800 transition-colors group"
                  >
                    <div className="flex items-center gap-2.5">
                      <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: '#10b981' }} />
                      <span className="text-sm text-gray-400 group-hover:text-white">চাকরির খবর</span>
                    </div>
                    <span className="text-xs text-gray-600 group-hover:text-gray-400">→</span>
                  </Link>
                </div>
              </div>

              <div className="bg-gray-900 border border-gray-800 rounded-xl p-5">
                <h3 className="font-semibold text-white mb-4">Most Read</h3>
                <div className="space-y-3">
                  {[...posts].sort((a, b) => (b.views ?? 0) - (a.views ?? 0)).slice(0, 5).map((p, i) => (
                    <div key={p.id} className="flex items-start gap-3">
                      <span className="text-xl font-black text-gray-700 leading-none">{i + 1}</span>
                      <div>
                        <Link to={`/news/${p.slug}`} className="text-sm text-gray-400 hover:text-white line-clamp-2 transition-colors">{p.title}</Link>
                        <p className="text-xs text-gray-600 mt-0.5">{`${(p.views ?? 0).toLocaleString()} views`}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
};

export default NewsPage;
