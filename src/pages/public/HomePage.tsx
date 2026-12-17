import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { TrendingUp, ChevronRight, Clock, Zap, Newspaper, Briefcase, Clapperboard } from 'lucide-react';
import { Navbar } from '../../components/layout/Navbar';
import { Footer } from '../../components/layout/Footer';
import { PostCard } from '../../components/shared/PostCard';
import { JobCard } from '../../components/shared/JobCard';
import { AdBanner } from '../../components/shared/AdBanner';
import { Badge } from '../../components/ui/Badge';
import { contentService } from '../../lib/contentService';
import { Seo } from '../../components/shared/Seo';
import { SITE_DESCRIPTION, SITE_URL } from '../../lib/site';
import { supabaseService } from '../../lib/supabaseService';
import type { Post, Category, Job } from '../../lib/supabase';
import { format } from 'date-fns';

const SECTION_SLUGS = ['bangladesh', 'sports', 'international'];

export const HomePage: React.FC = () => {
  const [posts, setPosts] = useState<Post[]>([]);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [breakingIndex, setBreakingIndex] = useState(0);

  useEffect(() => {
    setLoading(true);
    void Promise.all([
      contentService.getPosts(),
      supabaseService.getCategories(),
      supabaseService.getJobs().catch(() => [] as Job[]),
    ]).then(([postData, categoryData, jobData]) => {
      setPosts(postData);
      setCategories(categoryData);
      setJobs(jobData);
    }).finally(() => setLoading(false));
  }, []);

  const breakingPosts = posts.filter(p => p.is_breaking);
  const topStory = posts.find(p => p.is_featured) ?? posts[0];
  const latestPosts = posts.slice(0, 6);
  const trendingPosts = [...posts].sort((a, b) => (b.views ?? 0) - (a.views ?? 0)).slice(0, 5);

  useEffect(() => {
    if (breakingPosts.length <= 1) return;
    const timer = setInterval(() => {
      setBreakingIndex(i => (i + 1) % breakingPosts.length);
    }, 4000);
    return () => clearInterval(timer);
  }, [breakingPosts.length]);

  const sectionFor = (slug: string) => {
    const category = categories.find(c => c.slug === slug);
    if (!category) return null;
    const sectionPosts = posts.filter(p => p.category_id === category.id).slice(0, 4);
    return sectionPosts.length > 0 ? { category, posts: sectionPosts } : null;
  };

  const entertainmentCategory = categories.find(c => c.slug === 'entertainment');
  const entertainmentPosts = entertainmentCategory
    ? posts.filter(p => p.category_id === entertainmentCategory.id).slice(0, 5)
    : [];

  return (
    <div className="min-h-screen bg-gray-950">
      <Seo title="খবরনাও – সর্বশেষ বাংলাদেশ ও বিশ্বের খবর, ব্রেকিং নিউজ" description={SITE_DESCRIPTION} path="/" jsonLd={{ '@context': 'https://schema.org', '@type': 'WebSite', name: 'খবরনাও', url: SITE_URL, potentialAction: { '@type': 'SearchAction', target: `${SITE_URL}/search?q={search_term_string}`, 'query-input': 'required name=search_term_string' } }} />
      <Navbar />

      <div className="pt-16">
        {/* Breaking Ticker */}
        {breakingPosts.length > 0 && (
          <div className="bg-red-700">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center gap-3 py-2.5">
              <span className="flex items-center gap-1.5 flex-shrink-0 bg-white text-red-700 text-xs font-black px-2.5 py-1 rounded">
                <Zap size={12} className="fill-red-700" /> BREAKING
              </span>
              <Link
                key={breakingPosts[breakingIndex % breakingPosts.length].id}
                to={`/news/${breakingPosts[breakingIndex % breakingPosts.length].slug}`}
                className="text-white text-sm font-medium hover:underline truncate"
              >
                {breakingPosts[breakingIndex % breakingPosts.length].title}
              </Link>
            </div>
          </div>
        )}

        {loading ? (
          <div className="text-center py-32">
            <Newspaper size={48} className="text-gray-700 mx-auto mb-4" />
            <p className="text-gray-400">Loading news...</p>
          </div>
        ) : (
          <>
            {/* Top Story Hero */}
            {topStory && (
              <section className="relative flex items-end pb-12 pt-24 min-h-[480px]">
                <div className="absolute inset-0 overflow-hidden">
                  <img
                    src={topStory.featured_image}
                    alt={topStory.title}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-r from-gray-950 via-gray-950/80 to-transparent" />
                  <div className="absolute inset-0 bg-gradient-to-t from-gray-950 via-transparent to-gray-950/50" />
                </div>
                <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
                  <div className="max-w-2xl">
                    <div className="flex items-center gap-2 mb-4">
                      <span className="text-xs font-bold text-white bg-red-600 px-3 py-1 rounded-full uppercase tracking-wide">
                        Top Story
                      </span>
                      {topStory.category && (
                        <Badge color={topStory.category.color}>{topStory.category.name}</Badge>
                      )}
                    </div>
                    <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-white leading-tight mb-4">
                      {topStory.title}
                    </h1>
                    <p className="text-gray-300 text-lg leading-relaxed mb-4 line-clamp-3">
                      {topStory.excerpt ?? ''}
                    </p>
                    <div className="flex items-center gap-4 text-sm text-gray-400 mb-6">
                      <span>{topStory.created_at ? format(new Date(topStory.created_at), 'MMMM dd, yyyy') : ''}</span>
                      <span>•</span>
                      <span>{`${(topStory.views ?? 0).toLocaleString()} views`}</span>
                    </div>
                    <Link
                      to={`/news/${topStory.slug}`}
                      className="inline-flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white font-semibold px-6 py-3 rounded-xl transition-all shadow-lg shadow-red-900/40"
                    >
                      Read Full Story <ChevronRight size={18} />
                    </Link>
                  </div>
                </div>
              </section>
            )}

            {/* Header Ad */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
              <AdBanner position="header" />
            </div>

            {/* Latest News + Trending */}
            <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2">
                  <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-blue-600/20 rounded-lg flex items-center justify-center">
                        <Clock size={16} className="text-blue-400" />
                      </div>
                      <div>
                        <h2 className="text-xl font-bold text-white">Latest News</h2>
                        <p className="text-xs text-gray-500">Fresh from the newsroom</p>
                      </div>
                    </div>
                    <Link to="/news" className="flex items-center gap-1 text-sm text-red-400 hover:text-red-300 transition-colors">
                      View All <ChevronRight size={16} />
                    </Link>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    {latestPosts.map(post => (
                      <PostCard key={post.id} post={post} />
                    ))}
                  </div>
                </div>

                {/* Trending Sidebar */}
                <div className="space-y-6">
                  <AdBanner position="sidebar" />
                  <div className="bg-gray-900 border border-gray-800 rounded-xl p-5">
                    <h3 className="font-semibold text-white mb-4 flex items-center gap-2">
                      <span className="w-6 h-6 bg-orange-600/20 rounded-lg flex items-center justify-center">
                        <TrendingUp size={12} className="text-orange-400" />
                      </span>
                      Trending Now
                    </h3>
                    <div className="space-y-4">
                      {trendingPosts.map((post, idx) => (
                        <Link key={post.id} to={`/news/${post.slug}`} className="flex items-start gap-3 group">
                          <span className="text-2xl font-black text-gray-800 group-hover:text-red-600 transition-colors leading-none mt-1">
                            {String(idx + 1).padStart(2, '0')}
                          </span>
                          <div>
                            <h4 className="text-sm font-medium text-gray-400 group-hover:text-white transition-colors line-clamp-2 leading-snug">
                              {post.title}
                            </h4>
                            <p className="text-xs text-gray-600 mt-1">
                              {`${(post.views ?? 0).toLocaleString()} views`}
                              {post.created_at ? ` • ${format(new Date(post.created_at), 'MMM dd, yyyy')}` : ''}
                            </p>
                          </div>
                        </Link>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* Job Circulars */}
            {jobs.length > 0 && (
              <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-emerald-600/20 rounded-lg flex items-center justify-center">
                      <Briefcase size={16} className="text-emerald-400" />
                    </div>
                    <div>
                      <h2 className="text-xl font-bold text-white">চাকরির খবর</h2>
                      <p className="text-xs text-gray-500">সরকারি ও বেসরকারি চাকরির সর্বশেষ খবর</p>
                    </div>
                  </div>
                  <Link to="/jobs" className="flex items-center gap-1 text-sm text-emerald-400 hover:text-emerald-300 transition-colors">
                    সব চাকরির খবর <ChevronRight size={16} />
                  </Link>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                  {jobs.slice(0, 4).map(job => (
                    <JobCard key={job.id} job={job} />
                  ))}
                </div>
              </section>
            )}

            {/* Entertainment, dedicated section for film, TV, music & star news */}
            {entertainmentPosts.length > 0 && (
              <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-pink-600/20 rounded-lg flex items-center justify-center">
                      <Clapperboard size={16} className="text-pink-400" />
                    </div>
                    <div>
                      <h2 className="text-xl font-bold text-white">বিনোদন</h2>
                      <p className="text-xs text-gray-500">চলচ্চিত্র, নাটক, গান আর তারকাদের সব খবর</p>
                    </div>
                  </div>
                  <Link to="/category/entertainment" className="flex items-center gap-1 text-sm text-pink-400 hover:text-pink-300 transition-colors">
                    সব বিনোদন খবর <ChevronRight size={16} />
                  </Link>
                </div>
                <div className="grid grid-cols-1 lg:grid-cols-5 gap-5">
                  {/* Featured entertainment story */}
                  <Link
                    to={`/news/${entertainmentPosts[0].slug}`}
                    className={`group relative rounded-2xl overflow-hidden border border-gray-800 min-h-[320px] flex items-end ${entertainmentPosts.length > 1 ? 'lg:col-span-3' : 'lg:col-span-5'}`}
                  >
                    <img
                      src={entertainmentPosts[0].featured_image}
                      alt={entertainmentPosts[0].title}
                      className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-gray-950 via-gray-950/40 to-transparent" />
                    <div className="relative p-6">
                      <span className="inline-block text-xs font-bold text-white bg-pink-600 px-3 py-1 rounded-full mb-3">বিনোদন</span>
                      <h3 className="text-2xl font-black text-white leading-tight mb-2 group-hover:text-pink-200 transition-colors">
                        {entertainmentPosts[0].title}
                      </h3>
                      {entertainmentPosts[0].excerpt && (
                        <p className="text-gray-300 text-sm leading-relaxed line-clamp-2">{entertainmentPosts[0].excerpt}</p>
                      )}
                      <p className="text-xs text-gray-400 mt-3">
                        {entertainmentPosts[0].created_at ? format(new Date(entertainmentPosts[0].created_at), 'MMMM dd, yyyy') : ''}
                      </p>
                    </div>
                  </Link>
                  {/* More entertainment stories */}
                  {entertainmentPosts.length > 1 && (
                    <div className="lg:col-span-2 flex flex-col gap-4">
                      {entertainmentPosts.slice(1, 5).map(post => (
                        <Link
                          key={post.id}
                          to={`/news/${post.slug}`}
                          className="group flex items-center gap-4 bg-gray-900 border border-gray-800 rounded-xl p-3 hover:border-pink-600/50 transition-colors flex-1"
                        >
                          <img
                            src={post.featured_image}
                            alt={post.title}
                            className="w-24 h-16 object-cover rounded-lg flex-shrink-0"
                            loading="lazy"
                          />
                          <div>
                            <h4 className="text-sm font-semibold text-gray-200 group-hover:text-pink-300 transition-colors line-clamp-2 leading-snug">
                              {post.title}
                            </h4>
                            <p className="text-xs text-gray-500 mt-1">
                              {post.created_at ? format(new Date(post.created_at), 'MMM dd, yyyy') : ''}
                            </p>
                          </div>
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              </section>
            )}

            {/* In-Content Ad */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2">
              <AdBanner position="in-content" />
            </div>

            {/* Category Sections */}
            {SECTION_SLUGS.map(slug => {
              const section = sectionFor(slug);
              if (!section) return null;
              return (
                <section key={slug} className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
                  <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center gap-3">
                      <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: section.category.color }} />
                      <h2 className="text-xl font-bold text-white">{section.category.name}</h2>
                    </div>
                    <Link to={`/category/${section.category.slug}`} className="flex items-center gap-1 text-sm text-red-400 hover:text-red-300 transition-colors">
                      View All <ChevronRight size={16} />
                    </Link>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                    {section.posts.map(post => (
                      <PostCard key={post.id} post={post} />
                    ))}
                  </div>
                </section>
              );
            })}

            {/* Footer Ad */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
              <AdBanner position="footer" />
            </div>
          </>
        )}
      </div>

      <Footer />
    </div>
  );
};

export default HomePage;
