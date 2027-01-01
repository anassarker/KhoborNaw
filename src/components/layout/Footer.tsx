import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Newspaper, Mail } from 'lucide-react';
import { useSiteStore } from '../../store/siteStore';
import { contentService } from '../../lib/contentService';
import { supabaseService } from '../../lib/supabaseService';
import type { Category, Post } from '../../lib/supabase';
import { format } from 'date-fns';

const SocialIcon: React.FC<{ href: string; children: React.ReactNode; hoverColor: string }> = ({ href, children, hoverColor }) => (
  <a href={href} target="_blank" rel="noopener noreferrer"
    className={`w-9 h-9 bg-gray-800 rounded-lg flex items-center justify-center text-gray-400 hover:text-white transition-all ${hoverColor}`}>
    {children}
  </a>
);

export const Footer: React.FC = () => {
  const { settings } = useSiteStore();
  const [categories, setCategories] = useState<Category[]>([]);
  const [latestPosts, setLatestPosts] = useState<Post[]>([]);

  useEffect(() => {
    // Load each column independently with a lightweight query, so a slow or
    // failed request never leaves both footer columns empty.
    void supabaseService.getCategories()
      .then(categoryData => setCategories(categoryData.slice(0, 8)))
      .catch(error => console.error('Failed to load footer categories', error));
    void contentService.getLatestPosts(5)
      .then(postData => setLatestPosts(postData.slice(0, 5)))
      .catch(error => console.error('Failed to load footer latest news', error));
  }, []);

  return (
    <footer className="bg-gray-950 border-t border-gray-800 mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="lg:col-span-1">
            <Link to="/" className="flex items-center gap-2.5 mb-4">
              <div className="w-9 h-9 bg-red-600 rounded-xl flex items-center justify-center">
                <Newspaper size={20} className="text-white" />
              </div>
              <span className="text-xl font-bold text-white">{settings.site_name}</span>
            </Link>
            <p className="text-gray-400 text-sm leading-relaxed mb-4">
              {settings.site_tagline || 'Latest Bangladesh & world news, breaking stories and in-depth reporting, around the clock.'}
            </p>
            <div className="flex items-center gap-2 flex-wrap">
              {settings.social_facebook && (
                <SocialIcon href={settings.social_facebook} hoverColor="hover:bg-blue-600">
                  <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/></svg>
                </SocialIcon>
              )}
              {settings.social_twitter && (
                <SocialIcon href={settings.social_twitter} hoverColor="hover:bg-sky-500">
                  <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor"><path d="M22 4s-.7 2.1-2 3.4c1.6 10-9.4 17.3-18 11.6 2.2.1 4.4-.6 6-2C3 15.5.5 9.6 3 5c2.2 2.6 5.6 4.1 9 4-.9-4.2 4-6.6 7-3.8 1.1 0 3-1.2 3-1.2z"/></svg>
                </SocialIcon>
              )}
              {settings.social_instagram && (
                <SocialIcon href={settings.social_instagram} hoverColor="hover:bg-pink-600">
                  <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2"><rect x="2" y="2" width="20" height="20" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/></svg>
                </SocialIcon>
              )}
              {settings.social_youtube && (
                <SocialIcon href={settings.social_youtube} hoverColor="hover:bg-red-600">
                  <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor"><path d="M22.54 6.42a2.78 2.78 0 0 0-1.95-1.96C18.88 4 12 4 12 4s-6.88 0-8.59.46a2.78 2.78 0 0 0-1.95 1.96A29 29 0 0 0 1 12a29 29 0 0 0 .46 5.58A2.78 2.78 0 0 0 3.41 19.6C5.12 20 12 20 12 20s6.88 0 8.59-.46a2.78 2.78 0 0 0 1.95-1.95A29 29 0 0 0 23 12a29 29 0 0 0-.46-5.58z"/><polygon points="9.75 15.02 15.5 12 9.75 8.98 9.75 15.02" fill="white"/></svg>
                </SocialIcon>
              )}
              <SocialIcon href={`mailto:${settings.contact_email}`} hoverColor="hover:bg-gray-600">
                <Mail size={16} />
              </SocialIcon>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-white font-semibold mb-4">Quick Links</h3>
            <ul className="space-y-2">
              {[
                { label: 'Home', href: '/' },
                { label: 'News', href: '/news' },
                { label: 'চাকরির খবর', href: '/jobs' },
                { label: 'চলমান নিয়োগ', href: '/jobs/running' },
                { label: 'About Us', href: '/about' },
                { label: 'Contact', href: '/contact' },
                { label: 'Privacy Policy', href: '/privacy' },
                { label: 'DMCA', href: '/dmca' },
              ].map((link) => (
                <li key={link.href}>
                  <Link to={link.href} className="text-gray-400 hover:text-red-400 text-sm transition-colors">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Categories */}
          <div>
            <h3 className="text-white font-semibold mb-4">Categories</h3>
            <ul className="space-y-2">
              {categories.map((cat) => (
                <li key={cat.id}>
                  <Link
                    to={`/category/${cat.slug}`}
                    className="flex items-center gap-2 text-gray-400 hover:text-red-400 text-sm transition-colors"
                  >
                    <span className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ backgroundColor: cat.color }} />
                    {cat.name}
                    {cat.post_count !== undefined && (
                      <span className="ml-auto text-xs text-gray-600">({cat.post_count})</span>
                    )}
                  </Link>
                </li>
              ))}
              <li>
                <Link
                  to="/jobs"
                  className="flex items-center gap-2 text-gray-400 hover:text-red-400 text-sm transition-colors"
                >
                  <span className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ backgroundColor: '#10b981' }} />
                  চাকরির খবর
                </Link>
              </li>
            </ul>
          </div>

          {/* Latest News */}
          <div>
            <h3 className="text-white font-semibold mb-4">Latest News</h3>
            <ul className="space-y-3">
              {latestPosts.map((post) => (
                <li key={post.id}>
                  <Link to={`/news/${post.slug}`} className="flex items-center gap-3 group">
                    <img
                      src={post.featured_image}
                      alt={post.title}
                      className="w-14 h-10 object-cover rounded-md flex-shrink-0 group-hover:opacity-80 transition-opacity"
                      loading="lazy"
                    />
                    <div>
                      <p className="text-sm text-gray-300 group-hover:text-red-400 transition-colors line-clamp-2 leading-tight">
                        {post.title}
                      </p>
                      <p className="text-xs text-gray-500 mt-0.5">
                        {post.created_at ? format(new Date(post.created_at), 'MMM dd, yyyy') : ''}
                      </p>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-8 border-t border-gray-800 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-gray-500 text-sm">{settings.footer_text}</p>
          <div className="flex items-center gap-4">
            <Link to="/privacy" className="text-gray-500 hover:text-gray-400 text-xs">Privacy Policy</Link>
            <Link to="/dmca" className="text-gray-500 hover:text-gray-400 text-xs">DMCA</Link>
            <Link to="/contact" className="text-gray-500 hover:text-gray-400 text-xs">Contact</Link>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
