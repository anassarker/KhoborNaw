import React, { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { Search, Newspaper } from 'lucide-react';
import { Navbar } from '../../components/layout/Navbar';
import { Footer } from '../../components/layout/Footer';
import { PostCard } from '../../components/shared/PostCard';
import { contentService } from '../../lib/contentService';
import { Seo } from '../../components/shared/Seo';
import type { Post } from '../../lib/supabase';

export const SearchPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const query = searchParams.get('q') || '';
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (query) {
      setLoading(true);
      const q = query.toLowerCase();
      contentService.getPosts().then(allPostsData => {
        const results = allPostsData.filter(p =>
          (p.title ?? '').toLowerCase().includes(q) ||
          (p.excerpt ?? '').toLowerCase().includes(q) ||
          (p.tags ?? []).some(t => (t ?? '').toLowerCase().includes(q))
        );
        setPosts(results);
      }).finally(() => setLoading(false));
    } else {
      setPosts([]);
      setLoading(false);
    }
  }, [query]);

  return (
    <div className="min-h-screen bg-gray-950">
      <Seo title="Search" description="Search news articles on খবরনাও." path="/search" noindex />
      <Navbar />

      <div className="pt-24 pb-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-8">
            <div className="flex items-center gap-3 mb-2">
              <Search size={24} className="text-red-400" />
              <h1 className="text-2xl font-bold text-white">Search Results</h1>
            </div>
            {query && (
              <p className="text-gray-400">
                {loading ? (
                  <>Searching for "<span className="text-white font-medium">{query}</span>"...</>
                ) : (
                  <>{posts.length} results for "<span className="text-white font-medium">{query}</span>"</>
                )}
              </p>
            )}
          </div>

          {/* Live Search Input */}
          <div className="relative mb-8">
            <Search size={20} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              defaultValue={query}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  const val = (e.target as HTMLInputElement).value;
                  window.location.href = `/search?q=${encodeURIComponent(val)}`;
                }
              }}
              placeholder="Search news, topics, tags..."
              className="w-full bg-gray-900 border border-gray-700 rounded-xl text-white placeholder-gray-500 pl-12 pr-4 py-4 text-lg focus:outline-none focus:ring-2 focus:ring-red-500"
            />
          </div>

          {loading && query ? (
            <div className="text-center py-20">
              <Search size={48} className="text-gray-700 mx-auto mb-4" />
              <p className="text-gray-400">Loading...</p>
            </div>
          ) : posts.length === 0 && query ? (
            <div className="text-center py-20">
              <Search size={48} className="text-gray-700 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-400">No results found</h3>
              <p className="text-sm text-gray-600 mt-1">Try different keywords or browse the latest news</p>
              <div className="flex items-center justify-center gap-3 mt-6">
                <Link to="/news" className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg text-sm hover:bg-red-700 transition-colors">
                  <Newspaper size={16} /> Latest News
                </Link>
                <Link to="/" className="flex items-center gap-2 px-4 py-2 bg-gray-800 text-white rounded-lg text-sm hover:bg-gray-700 transition-colors">
                  Go Home
                </Link>
              </div>
            </div>
          ) : posts.length > 0 ? (
            <div>
              <div className="flex items-center gap-2 mb-4">
                <Newspaper size={18} className="text-red-400" />
                <h2 className="text-lg font-semibold text-white">Articles ({posts.length})</h2>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {posts.map(p => <PostCard key={p.id} post={p} />)}
              </div>
            </div>
          ) : null}
        </div>
      </div>

      <Footer />
    </div>
  );
};

export default SearchPage;
