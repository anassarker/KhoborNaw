import React, { useState, useEffect } from 'react';
import { Trash2, Check, X, MessageCircle, Search } from 'lucide-react';
import { AdminLayout } from './AdminLayout';
import { Modal } from '../../components/ui/Modal';
import { Button } from '../../components/ui/Button';
import { dataService } from '../../lib/mockData';
import { commentService } from '../../lib/commentService';
import { isSupabaseConfigured } from '../../lib/supabase';
import type { Comment } from '../../lib/supabase';
import toast from 'react-hot-toast';
import { format } from 'date-fns';

export const CommentsManager: React.FC = () => {
  const [comments, setComments] = useState<Comment[]>([]);
  const [search, setSearch] = useState('');
  const [activeTab, setActiveTab] = useState<'all' | 'approved' | 'pending'>('all');
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [usingSupabase, setUsingSupabase] = useState(false);

  useEffect(() => {
    if (isSupabaseConfigured) {
      commentService.getAllComments()
        .then(data => {
          setComments(data);
          setUsingSupabase(true);
        })
        .catch(() => setComments(dataService.getComments()));
    } else {
      setComments(dataService.getComments());
    }
  }, []);

  const filtered = comments.filter(c => {
    const matchSearch = (c.author_name ?? '').toLowerCase().includes(search.toLowerCase()) ||
      (c.content ?? '').toLowerCase().includes(search.toLowerCase());
    const matchTab = activeTab === 'all' || (activeTab === 'approved' ? c.is_approved : !c.is_approved);
    return matchSearch && matchTab;
  });

  const approve = async (id: string) => {
    if (usingSupabase) {
      try {
        await commentService.setCommentApproval(id, true);
      } catch {
        toast.error('Could not approve the comment. Please try again.');
        return;
      }
    }
    const updated = comments.map(c => c.id === id ? { ...c, is_approved: true } : c);
    if (!usingSupabase) dataService.saveComments(updated);
    setComments(updated);
    toast.success('Comment approved!');
  };

  const reject = async (id: string) => {
    if (usingSupabase) {
      try {
        await commentService.setCommentApproval(id, false);
      } catch {
        toast.error('Could not reject the comment. Please try again.');
        return;
      }
    }
    const updated = comments.map(c => c.id === id ? { ...c, is_approved: false } : c);
    if (!usingSupabase) dataService.saveComments(updated);
    setComments(updated);
    toast.success('Comment rejected!');
  };

  const handleDelete = async (id: string) => {
    if (usingSupabase) {
      try {
        await commentService.deleteComment(id);
      } catch {
        toast.error('Could not delete the comment. Please try again.');
        setDeleteId(null);
        return;
      }
    }
    const updated = comments.filter(c => c.id !== id);
    if (!usingSupabase) dataService.saveComments(updated);
    setComments(updated);
    setDeleteId(null);
    toast.success('Comment deleted!');
  };

  const counts = {
    all: comments.length,
    approved: comments.filter(c => c.is_approved).length,
    pending: comments.filter(c => !c.is_approved).length,
  };

  return (
    <AdminLayout>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-black text-white">Comments</h2>
          <p className="text-gray-400 text-sm">{comments.length} total comments</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 mb-4">
        {(['all', 'approved', 'pending'] as const).map(tab => (
          <button key={tab} onClick={() => setActiveTab(tab)}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors capitalize ${activeTab === tab ? 'bg-red-600 text-white' : 'bg-gray-800 text-gray-400 hover:text-white'}`}>
            {tab} ({counts[tab]})
          </button>
        ))}
      </div>

      {/* Search */}
      <div className="relative mb-4">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
        <input type="text" value={search} onChange={e => setSearch(e.target.value)}
          placeholder="Search comments..."
          className="w-full bg-gray-900 border border-gray-800 rounded-lg text-white pl-9 pr-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-red-500" />
      </div>

      <div className="space-y-3">
        {filtered.map(comment => (
          <div key={comment.id}
            className={`bg-gray-900 border rounded-xl p-5 ${comment.is_approved ? 'border-gray-800' : 'border-yellow-800/30 bg-yellow-900/5'}`}>
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-start gap-3 flex-1">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-red-500 to-orange-500 flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
                  {(comment.author_name || '?').charAt(0).toUpperCase()}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap mb-1">
                    <span className="font-medium text-white text-sm">{comment.author_name}</span>
                    {comment.author_email && (
                      <span className="text-xs text-gray-500">{comment.author_email}</span>
                    )}
                    <span className="text-xs text-gray-500">
                      {format(new Date(comment.created_at), 'MMM dd, yyyy HH:mm')}
                    </span>
                    {comment.post_id && (
                      <span className="text-xs text-purple-400 bg-purple-900/20 px-1.5 py-0.5 rounded">Article Comment</span>
                    )}
                    {!comment.is_approved && (
                      <span className="text-xs text-yellow-400 bg-yellow-900/20 px-1.5 py-0.5 rounded">Pending</span>
                    )}
                    {comment.is_approved && (
                      <span className="text-xs text-green-400 bg-green-900/20 px-1.5 py-0.5 rounded">Approved</span>
                    )}
                  </div>
                  <p className="text-sm text-gray-300 leading-relaxed">{comment.content}</p>
                </div>
              </div>
              <div className="flex items-center gap-1 flex-shrink-0">
                {!comment.is_approved && (
                  <button onClick={() => approve(comment.id)}
                    className="p-1.5 text-gray-400 hover:text-green-400 hover:bg-green-900/20 rounded-lg transition-colors" title="Approve">
                    <Check size={15} />
                  </button>
                )}
                {comment.is_approved && (
                  <button onClick={() => reject(comment.id)}
                    className="p-1.5 text-gray-400 hover:text-yellow-400 hover:bg-yellow-900/20 rounded-lg transition-colors" title="Reject">
                    <X size={15} />
                  </button>
                )}
                <button onClick={() => setDeleteId(comment.id)}
                  className="p-1.5 text-gray-400 hover:text-red-400 hover:bg-red-900/20 rounded-lg transition-colors">
                  <Trash2 size={15} />
                </button>
              </div>
            </div>
          </div>
        ))}

        {filtered.length === 0 && (
          <div className="text-center py-16 text-gray-500">
            <MessageCircle size={40} className="mx-auto mb-3" />
            <p>No comments found</p>
          </div>
        )}
      </div>

      <Modal isOpen={!!deleteId} onClose={() => setDeleteId(null)} title="Confirm Delete" size="sm">
        <p className="text-gray-300 mb-4">Delete this comment permanently?</p>
        <div className="flex gap-3">
          <Button variant="danger" onClick={() => deleteId && handleDelete(deleteId)} className="flex-1">Delete</Button>
          <Button variant="outline" onClick={() => setDeleteId(null)}>Cancel</Button>
        </div>
      </Modal>
    </AdminLayout>
  );
};
