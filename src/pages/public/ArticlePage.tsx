import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Calendar, Eye, Tag, Share2, MessageCircle, ChevronRight, Link2, User } from 'lucide-react';
import { Navbar } from '../../components/layout/Navbar';
import { Footer } from '../../components/layout/Footer';
import { PostCard } from '../../components/shared/PostCard';
import { AdBanner } from '../../components/shared/AdBanner';
import { Badge } from '../../components/ui/Badge';
import { contentService } from '../../lib/contentService';
import { commentService, isUuid } from '../../lib/commentService';
import { supabase, isSupabaseConfigured } from '../../lib/supabase';
import { Seo } from '../../components/shared/Seo';
import { SITE_URL } from '../../lib/site';
import type { Post, Comment } from '../../lib/supabase';
import { format } from 'date-fns';

// localStorage fallback for comments on mock (non-UUID) articles, mirrors the
// previous BlogDetailPage behaviour without depending on the mock data service.
const LOCAL_COMMENTS_KEY = 'খবরনাও_comments';

function getLocalComments(): Comment[] {
  try {
    const stored = localStorage.getItem(LOCAL_COMMENTS_KEY);
    return stored ? (JSON.parse(stored) as Comment[]) : [];
  } catch {
    return [];
  }
}

function saveLocalComments(comments: Comment[]) {
  try {
    localStorage.setItem(LOCAL_COMMENTS_KEY, JSON.stringify(comments));
  } catch {
    // storage unavailable, comment simply won't persist locally
  }
}

export const ArticlePage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const [post, setPost] = useState<Post | null>(null);
  const [relatedPosts, setRelatedPosts] = useState<Post[]>([]);
  const [comments, setComments] = useState<Comment[]>([]);
  const [commentForm, setCommentForm] = useState({ name: '', email: '', content: '' });
  const [commentLoading, setCommentLoading] = useState(false);
  const [commentSubmitted, setCommentSubmitted] = useState(false);
  const [commentError, setCommentError] = useState('');
  const [copied, setCopied] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    setCommentSubmitted(false);
    setCommentError('');
    setCopied(false);
    contentService.getPosts().then(all => {
      const found = all.find(p => p.slug === slug);
      if (found) {
        setPost(found);
        const related = all
          .filter(p => p.id !== found.id && p.category_id === found.category_id)
          .slice(0, 3);
        setRelatedPosts(related);
        const localComments = () => getLocalComments().filter(c => c.post_id === found.id && c.is_approved);
        if (isSupabaseConfigured && isUuid(found.id)) {
          // Count this view (best-effort; the RPC bumps posts.views by 1 and
          // returns the new total so the reader sees the live number).
          supabase.rpc('increment_post_views', { p_post_id: found.id }).then(
            ({ data }) => {
              if (typeof data === 'number') {
                setPost(prev => (prev && prev.id === found.id ? { ...prev, views: data } : prev));
              }
            },
            () => { /* view counting must never break the article */ }
          );
          commentService.getApprovedComments(found.id)
            .then(setComments)
            .catch(() => setComments(localComments()));
        } else {
          setComments(localComments());
        }
      }
    }).finally(() => setLoading(false));
    window.scrollTo(0, 0);
  }, [slug]);

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // clipboard unavailable
    }
  };

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({ title: post?.title, url: window.location.href });
    } else {
      void handleCopyLink();
    }
  };

  const handleCommentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!post || !commentForm.name.trim() || !commentForm.content.trim()) return;
    setCommentLoading(true);
    setCommentError('');
    try {
      if (isSupabaseConfigured && isUuid(post.id)) {
        await commentService.submitComment({
          post_id: post.id,
          author_name: commentForm.name.trim(),
          author_email: commentForm.email.trim(),
          content: commentForm.content.trim(),
        });
      } else {
        const newComment: Comment = {
          id: Date.now().toString(36) + Math.random().toString(36).substr(2),
          post_id: post.id,
          author_name: commentForm.name,
          author_email: commentForm.email,
          content: commentForm.content,
          is_approved: false,
          created_at: new Date().toISOString(),
        };
        saveLocalComments([...getLocalComments(), newComment]);
      }
      setCommentForm({ name: '', email: '', content: '' });
      setCommentSubmitted(true);
    } catch {
      setCommentError('Sorry, your comment could not be submitted. Please try again.');
    } finally {
      setCommentLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-950 flex items-center justify-center">
        <Seo title="Loading Article" description="Loading article on খবরনাও." noindex />
        <Navbar />
        <p className="text-gray-400">Loading...</p>
      </div>
    );
  }

  if (!post) {
    return (
      <div className="min-h-screen bg-gray-950 flex items-center justify-center">
        <Seo title="Article Not Found" description="This article could not be found on খবরনাও." noindex />
        <Navbar />
        <p className="text-gray-400">Article not found</p>
      </div>
    );
  }

  const articleUrl = `${SITE_URL}/news/${post.slug}`;
  const shareText = encodeURIComponent(post.title ?? '');
  const shareUrl = encodeURIComponent(articleUrl);
  const shareLinks = [
    { label: 'Facebook', href: `https://www.facebook.com/sharer/sharer.php?u=${shareUrl}` },
    { label: 'X', href: `https://twitter.com/intent/tweet?url=${shareUrl}&text=${shareText}` },
    { label: 'WhatsApp', href: `https://wa.me/?text=${encodeURIComponent(`${post.title ?? ''} ${articleUrl}`)}` },
  ];

  return (
    <div className="min-h-screen bg-gray-950">
      <Seo
        title={post.seo_title || post.title}
        description={post.seo_description || post.excerpt}
        path={`/news/${post.slug}`}
        image={post.featured_image}
        type="article"
        jsonLd={{
          '@context': 'https://schema.org',
          '@type': 'NewsArticle',
          headline: post.title,
          description: post.excerpt,
          image: post.featured_image ? [post.featured_image] : undefined,
          datePublished: post.created_at,
          dateModified: post.updated_at,
          mainEntityOfPage: articleUrl,
          author: { '@type': 'Organization', name: 'খবরনাও', url: SITE_URL },
          publisher: { '@type': 'Organization', name: 'খবরনাও', url: SITE_URL },
        }}
      />
      <Navbar />

      <div className="pt-16">
        {/* Hero Image */}
        <div className="relative h-72 sm:h-96 overflow-hidden">
          <img src={post.featured_image} alt={post.title} className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-gray-950 via-gray-950/60 to-transparent" />
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-8 relative">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Article */}
            <div className="lg:col-span-2">
              {/* Breadcrumb */}
              <div className="flex items-center gap-2 text-sm text-gray-500 mb-4">
                <Link to="/" className="hover:text-gray-400">Home</Link>
                <ChevronRight size={14} />
                <Link to="/news" className="hover:text-gray-400">News</Link>
                <ChevronRight size={14} />
                <span className="text-gray-400 truncate">{post.title}</span>
              </div>

              {post.category && (
                <Badge color={post.category.color} className="mb-3">{post.category.name}</Badge>
              )}

              <h1 className="text-2xl sm:text-3xl font-black text-white leading-tight mb-4">{post.title}</h1>

              <div className="flex flex-wrap items-center gap-4 text-sm text-gray-500 mb-6">
                <span className="flex items-center gap-1.5">
                  <User size={13} />
                  By খবরনাও Newsroom
                </span>
                <span className="flex items-center gap-1.5">
                  <Calendar size={13} />
                  {format(new Date(post.created_at), 'MMMM dd, yyyy')}
                </span>
                <span className="flex items-center gap-1.5">
                  <Eye size={13} />
                  {`${(post.views ?? 0).toLocaleString()} views`}
                </span>
                <button onClick={handleShare} className="flex items-center gap-1.5 text-red-400 hover:text-red-300 transition-colors">
                  <Share2 size={13} /> Share
                </button>
              </div>

              {/* In-Content Ad */}
              <AdBanner position="in-content" className="mb-6" />

              {/* Content */}
              <div
                className="prose prose-invert max-w-none prose-headings:text-white prose-p:text-gray-300 prose-a:text-red-400 prose-strong:text-white prose-li:text-gray-300"
                dangerouslySetInnerHTML={{ __html: post.content ?? '' }}
                style={{ lineHeight: '1.8' }}
              />

              {/* Tags */}
              {(post.tags ?? []).length > 0 && (
                <div className="flex items-center gap-2 flex-wrap mt-8 pt-6 border-t border-gray-800">
                  <Tag size={14} className="text-gray-500" />
                  {(post.tags ?? []).map(tag => (
                    <span key={tag} className="px-2.5 py-1 bg-gray-800 hover:bg-gray-700 text-gray-400 hover:text-white text-xs rounded-lg transition-colors cursor-pointer">
                      #{tag}
                    </span>
                  ))}
                </div>
              )}

              {/* Share Row */}
              <div className="mt-6 p-4 bg-gray-900 border border-gray-800 rounded-xl flex items-center gap-3 flex-wrap">
                <span className="text-sm text-gray-400">Share this article:</span>
                <button
                  onClick={handleCopyLink}
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-red-600 hover:bg-red-700 text-white text-xs rounded-lg transition-colors"
                >
                  <Link2 size={12} /> {copied ? 'Copied!' : 'Copy Link'}
                </button>
                {shareLinks.map(link => (
                  <a
                    key={link.label}
                    href={link.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-gray-700 hover:bg-gray-600 text-white text-xs rounded-lg transition-colors"
                  >
                    {link.label}
                  </a>
                ))}
              </div>

              {/* Comments */}
              <div className="mt-8 bg-gray-900 border border-gray-800 rounded-xl p-6">
                <h2 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                  <MessageCircle size={18} className="text-blue-400" />
                  Comments ({comments.length})
                </h2>

                {comments.length > 0 ? (
                  <div className="space-y-4 mb-6">
                    {comments.map(comment => (
                      <div key={comment.id} className="flex gap-3">
                        <div className="w-9 h-9 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-white text-sm font-bold flex-shrink-0">
                          {(comment.author_name || '?').charAt(0).toUpperCase()}
                        </div>
                        <div className="flex-1 bg-gray-800 rounded-xl p-3">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="text-sm font-medium text-white">{comment.author_name}</span>
                            <span className="text-xs text-gray-500">{format(new Date(comment.created_at), 'MMM dd, yyyy')}</span>
                          </div>
                          <p className="text-sm text-gray-300">{comment.content}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-500 text-sm mb-6">No comments yet. Start the conversation!</p>
                )}

                {commentSubmitted && (
                  <p className="mb-4 text-sm text-green-400 bg-green-900/20 border border-green-800/40 rounded-lg px-3 py-2.5">
                    Thanks, your comment is awaiting moderation.
                  </p>
                )}
                {commentError && (
                  <p className="mb-4 text-sm text-red-400 bg-red-900/20 border border-red-800/40 rounded-lg px-3 py-2.5">
                    {commentError}
                  </p>
                )}
                <form onSubmit={handleCommentSubmit} className="space-y-3 border-t border-gray-800 pt-5">
                  <h3 className="text-sm font-semibold text-gray-300">Leave a Comment</h3>
                  <div className="grid grid-cols-2 gap-3">
                    <input
                      type="text" placeholder="Your Name *" required value={commentForm.name}
                      onChange={(e) => setCommentForm(f => ({ ...f, name: e.target.value }))}
                      className="bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-500 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-red-500"
                    />
                    <input
                      type="email" placeholder="Email (optional)" value={commentForm.email}
                      onChange={(e) => setCommentForm(f => ({ ...f, email: e.target.value }))}
                      className="bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-500 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-red-500"
                    />
                  </div>
                  <textarea
                    placeholder="Your comment..." required rows={4} value={commentForm.content}
                    onChange={(e) => setCommentForm(f => ({ ...f, content: e.target.value }))}
                    className="w-full bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-500 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-red-500 resize-none"
                  />
                  <button type="submit" disabled={commentLoading}
                    className="bg-red-600 hover:bg-red-700 disabled:opacity-50 text-white font-medium px-5 py-2.5 rounded-lg transition-colors text-sm">
                    {commentLoading ? 'Submitting...' : 'Post Comment'}
                  </button>
                </form>
              </div>

              {/* Related Articles */}
              {relatedPosts.length > 0 && (
                <div className="mt-8">
                  <h2 className="text-xl font-bold text-white mb-4">Related Articles</h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {relatedPosts.map(p => <PostCard key={p.id} post={p} />)}
                  </div>
                </div>
              )}
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              <AdBanner position="sidebar" />
              <div className="bg-gray-900 border border-gray-800 rounded-xl p-5">
                <h3 className="font-semibold text-white mb-4">Most Read</h3>
                <div className="space-y-3">
                  {[...relatedPosts].sort((a, b) => (b.views ?? 0) - (a.views ?? 0)).slice(0, 5).map((p, i) => (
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

export default ArticlePage;
