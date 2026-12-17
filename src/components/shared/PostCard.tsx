import React from 'react';
import { Link } from 'react-router-dom';
import { Calendar, Eye, Tag } from 'lucide-react';
import type { Post } from '../../lib/supabase';
import { Badge } from '../ui/Badge';
import { format } from 'date-fns';

interface PostCardProps {
  post: Post;
  featured?: boolean;
}

export const PostCard: React.FC<PostCardProps> = ({ post, featured = false }) => {
  const formattedDate = post.created_at
    ? format(new Date(post.created_at), 'MMM dd, yyyy')
    : '';

  if (featured) {
    return (
      <Link to={`/news/${post.slug}`} className="group block relative rounded-2xl overflow-hidden aspect-[16/9]">
        <img
          src={post.featured_image}
          alt={post.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent" />
        <div className="absolute bottom-0 left-0 right-0 p-6">
          {post.category && (
            <Badge color={post.category.color} className="mb-3">{post.category.name}</Badge>
          )}
          <h2 className="text-2xl font-bold text-white group-hover:text-red-400 transition-colors line-clamp-2 mb-2">
            {post.title}
          </h2>
          <p className="text-gray-300 text-sm line-clamp-2 mb-3">{post.excerpt}</p>
          <div className="flex items-center gap-3 text-xs text-gray-400">
            <span className="flex items-center gap-1"><Calendar size={11} />{formattedDate}</span>
            <span className="flex items-center gap-1"><Eye size={11} />{`${(post.views ?? 0).toLocaleString()} views`}</span>
          </div>
        </div>
      </Link>
    );
  }

  return (
    <Link to={`/news/${post.slug}`} className="group block bg-gray-900 rounded-xl overflow-hidden border border-gray-800 hover:border-gray-700 transition-all duration-300 hover:shadow-xl hover:shadow-black/30">
      <div className="relative aspect-[16/9] overflow-hidden">
        <img
          src={post.featured_image}
          alt={post.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          loading="lazy"
        />
        {post.category && (
          <div className="absolute top-3 left-3">
            <Badge color={post.category.color}>{post.category.name}</Badge>
          </div>
        )}
      </div>
      <div className="p-4">
        <h3 className="font-semibold text-white group-hover:text-red-400 transition-colors line-clamp-2 mb-2 leading-snug">
          {post.title}
        </h3>
        <p className="text-sm text-gray-400 line-clamp-2 mb-3">{post.excerpt}</p>
        <div className="flex items-center justify-between text-xs text-gray-500">
          <span className="flex items-center gap-1">
            <Calendar size={11} />{formattedDate}
          </span>
          <div className="flex items-center gap-2">
            <span className="flex items-center gap-1"><Eye size={11} />{`${(post.views ?? 0).toLocaleString()} views`}</span>
            {(post.tags ?? []).length > 0 && (
              <span className="flex items-center gap-1"><Tag size={11} />{(post.tags ?? [])[0]}</span>
            )}
          </div>
        </div>
      </div>
    </Link>
  );
};
