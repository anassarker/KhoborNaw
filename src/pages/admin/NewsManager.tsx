import React, { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, Eye, EyeOff, Search, Newspaper, Upload, Image as ImageIcon, Zap, Star } from 'lucide-react';
import { AdminLayout } from './AdminLayout';
import { Modal } from '../../components/ui/Modal';
import { Button } from '../../components/ui/Button';
import { Input, Textarea, Select } from '../../components/ui/Input';
import { supabaseService } from '../../lib/supabaseService';
import type { Post, Category } from '../../lib/supabase';
import toast from 'react-hot-toast';
import { format } from 'date-fns';

const emptyPost: Omit<Post, 'id' | 'created_at' | 'updated_at' | 'views' | 'author_id'> = {
  title: '', slug: '', content: '', excerpt: '', featured_image: '',
  category_id: '', tags: [], status: 'draft', seo_title: '', seo_description: '', type: 'blog',
  is_breaking: false, is_featured: false,
};

const imageToDataUrl = (file: File): Promise<string> => new Promise((resolve, reject) => {
  if (!file.type.startsWith('image/')) {
    reject(new Error('Please choose an image file.'));
    return;
  }
  if (file.size > 8 * 1024 * 1024) {
    reject(new Error('Image must be smaller than 8 MB.'));
    return;
  }

  const reader = new FileReader();
  reader.onerror = () => reject(new Error('Could not read this image.'));
  reader.onload = () => {
    const image = new Image();
    image.onerror = () => reject(new Error('Could not process this image.'));
    image.onload = () => {
      const maxWidth = 1600;
      const scale = Math.min(1, maxWidth / image.width);
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(image.width * scale);
      canvas.height = Math.round(image.height * scale);
      const context = canvas.getContext('2d');
      if (!context) return reject(new Error('Could not process this image.'));
      context.drawImage(image, 0, 0, canvas.width, canvas.height);
      resolve(canvas.toDataURL('image/jpeg', 0.84));
    };
    image.src = String(reader.result);
  };
  reader.readAsDataURL(file);
});

export const NewsManager: React.FC = () => {
  const [posts, setPosts] = useState<Post[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingPost, setEditingPost] = useState<Post | null>(null);
  const [form, setForm] = useState<typeof emptyPost>({ ...emptyPost });
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'all' | 'published' | 'draft'>('all');
  const [imageDragActive, setImageDragActive] = useState(false);

  useEffect(() => {
  const loadData = async () => {
    try {
      const posts = await supabaseService.getPosts();
      const categories = await supabaseService.getCategories();
      setPosts(posts ?? []);
      setCategories(categories ?? []);
    } catch (err) {
      console.error(err);
      toast.error('Failed to load articles');
    }
  };

  loadData();
}, []);

  const filtered = posts.filter(p => {
    const matchSearch = (p.title ?? '').toLowerCase().includes(search.toLowerCase());
    const matchTab = activeTab === 'all' || p.status === activeTab;
    return matchSearch && matchTab;
  });

  const openAdd = () => {
    setEditingPost(null);
    setForm({ ...emptyPost });
    setIsModalOpen(true);
  };

  const openEdit = (post: Post) => {
    setEditingPost(post);
    setForm({
      title: post.title, slug: post.slug, content: post.content, excerpt: post.excerpt,
      featured_image: post.featured_image, category_id: post.category_id, tags: post.tags,
      status: post.status, seo_title: post.seo_title, seo_description: post.seo_description, type: post.type,
      is_breaking: post.is_breaking ?? false, is_featured: post.is_featured ?? false,
    });
    setIsModalOpen(true);
  };

  const handleFeaturedImage = async (file?: File) => {
    if (!file) return;
    try {
      const featuredImage = await imageToDataUrl(file);
      setForm(current => ({ ...current, featured_image: featuredImage }));
      toast.success('Featured image selected');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Image upload failed');
    }
  };

  const handleSave = async () => {
  if (!form.title.trim()) {
    toast.error('Title is required');
    return;
  }

  setLoading(true);

  try {
    const slug =
      form.slug ||
      form.title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '');

    if (editingPost) {
      const updatedPost = await supabaseService.updatePost(
        editingPost.id,
        {
          ...form,
          slug,
          updated_at: new Date().toISOString(),
        }
      );

      setPosts(prev =>
        prev.map(p =>
          p.id === editingPost.id ? updatedPost : p
        )
      );

      toast.success('Article updated!');
    } else {
      const newPost = await supabaseService.createPost({
        ...form,
        slug,
        views: 0,
        author_id: 'admin',
      });

      setPosts(prev => [newPost, ...prev]);

      toast.success('Article created!');
    }

    setIsModalOpen(false);
  } catch (err) {
    console.error(err);
    toast.error('Failed to save article');
  } finally {
    setLoading(false);
  }
};
  const handleDelete = async (id: string) => {
  try {
    await supabaseService.deletePost(id);

    setPosts(prev =>
      prev.filter(p => p.id !== id)
    );

    setDeleteId(null);

    toast.success('Article deleted!');
  } catch (err) {
    console.error(err);
    toast.error('Failed to delete article');
  }
};
  const toggleStatus = async (post: Post) => {
  try {
    const updatedPost = await supabaseService.updatePost(
      post.id,
      {
        status:
          post.status === 'published'
            ? 'draft'
            : 'published'
      }
    );

    setPosts(prev =>
      prev.map(p =>
        p.id === post.id ? updatedPost : p
      )
    );

    toast.success(
      updatedPost.status === 'published'
        ? 'Article published!'
        : 'Article drafted!'
    );
  } catch (err) {
    console.error(err);
    toast.error('Failed to update status');
  }
};

  const counts = {
    all: posts.length,
    published: posts.filter(p => p.status === 'published').length,
    draft: posts.filter(p => p.status === 'draft').length,
  };

  return (
    <AdminLayout>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-black text-white">News Articles</h2>
          <p className="text-gray-400 text-sm">{posts.length} articles total</p>
        </div>
        <Button onClick={openAdd}><Plus size={16} /> New Article</Button>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 mb-4">
        {(['all', 'published', 'draft'] as const).map(tab => (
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
          placeholder="Search articles..."
          className="w-full bg-gray-900 border border-gray-800 rounded-lg text-white pl-9 pr-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-red-500" />
      </div>

      {/* Table */}
      <div className="bg-gray-900 border border-gray-800 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-800">
                <th className="text-left px-5 py-3 text-xs font-medium text-gray-500 uppercase">Article</th>
                <th className="text-left px-5 py-3 text-xs font-medium text-gray-500 uppercase hidden md:table-cell">Category</th>
                <th className="text-left px-5 py-3 text-xs font-medium text-gray-500 uppercase hidden lg:table-cell">Date</th>
                <th className="text-left px-5 py-3 text-xs font-medium text-gray-500 uppercase hidden lg:table-cell">Views</th>
                <th className="text-left px-5 py-3 text-xs font-medium text-gray-500 uppercase">Status</th>
                <th className="text-right px-5 py-3 text-xs font-medium text-gray-500 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-800">
              {filtered.map(post => (
                <tr key={post.id} className="hover:bg-gray-800/50 transition-colors">
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-3">
                      <img src={post.featured_image} alt={post.title} className="w-12 h-8 object-cover rounded flex-shrink-0" />
                      <div>
                        <p className="text-sm font-medium text-white">{post.title}</p>
                        <p className="text-xs text-gray-500 truncate max-w-[250px]">{post.excerpt}</p>
                        {(post.is_breaking || post.is_featured) && (
                          <div className="flex items-center gap-1.5 mt-1">
                            {post.is_breaking && (
                              <span className="inline-flex items-center gap-1 text-[10px] font-bold px-1.5 py-0.5 rounded bg-red-600 text-white"><Zap size={9} /> BREAKING</span>
                            )}
                            {post.is_featured && (
                              <span className="inline-flex items-center gap-1 text-[10px] font-bold px-1.5 py-0.5 rounded bg-amber-500 text-gray-950"><Star size={9} /> FEATURED</span>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-3 hidden md:table-cell">
                    <span className="text-sm text-gray-400">{post.category?.name || 'Uncategorized'}</span>
                  </td>
                  <td className="px-5 py-3 hidden lg:table-cell">
                    <span className="text-xs text-gray-500">{post.created_at ? format(new Date(post.created_at), 'MMM dd, yyyy') : ''}</span>
                  </td>
                  <td className="px-5 py-3 hidden lg:table-cell">
                    <span className="text-sm text-gray-400">{(post.views ?? 0).toLocaleString()}</span>
                  </td>
                  <td className="px-5 py-3">
                    <button onClick={() => toggleStatus(post)}
                      className={`text-xs px-2.5 py-1 rounded-full font-medium transition-colors ${
                        post.status === 'published' ? 'bg-green-900/40 text-green-400 hover:bg-green-900/60' : 'bg-gray-700 text-gray-400 hover:bg-gray-600'
                      }`}>
                      {post.status}
                    </button>
                  </td>
                  <td className="px-5 py-3">
                    <div className="flex items-center justify-end gap-1">
                      <button onClick={() => toggleStatus(post)}
                        className="p-1.5 text-gray-400 hover:text-white hover:bg-gray-700 rounded-lg transition-colors">
                        {post.status === 'published' ? <EyeOff size={14} /> : <Eye size={14} />}
                      </button>
                      <button onClick={() => openEdit(post)}
                        className="p-1.5 text-gray-400 hover:text-blue-400 hover:bg-blue-900/20 rounded-lg transition-colors">
                        <Edit2 size={14} />
                      </button>
                      <button onClick={() => setDeleteId(post.id)}
                        className="p-1.5 text-gray-400 hover:text-red-400 hover:bg-red-900/20 rounded-lg transition-colors">
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filtered.length === 0 && (
            <div className="text-center py-12 text-gray-500">
              <Newspaper size={32} className="mx-auto mb-2" />
              <p className="text-sm">No articles found</p>
            </div>
          )}
        </div>
      </div>

      {/* Modal */}
      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)}
        title={editingPost ? 'Edit Article' : 'New Article'} size="2xl">
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <Input
  label="Article Title *"
  value={form.title}
  onChange={e =>
    setForm(f => ({
      ...f,
      title: e.target.value,
      slug: e.target.value
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '')
    }))
  }
  placeholder="Engaging news headline"
/>
            <Input
  label="Slug"
  value={form.slug}
  onChange={e =>
    setForm(f => ({
      ...f,
      slug: e.target.value
    }))
  }
  placeholder="auto-generated-slug"
/>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">Featured Image</label>
            <label
              onDragOver={event => { event.preventDefault(); setImageDragActive(true); }}
              onDragLeave={() => setImageDragActive(false)}
              onDrop={event => {
                event.preventDefault();
                setImageDragActive(false);
                void handleFeaturedImage(event.dataTransfer.files?.[0]);
              }}
              className={`flex min-h-28 cursor-pointer items-center justify-center rounded-lg border border-dashed px-4 py-5 text-center transition-colors ${
                imageDragActive ? 'border-red-500 bg-red-500/10' : 'border-gray-700 bg-gray-800 hover:border-gray-500'
              }`}
            >
              <input type="file" accept="image/*" className="hidden" onChange={event => void handleFeaturedImage(event.target.files?.[0])} />
              <span className="flex flex-col items-center gap-2 text-sm text-gray-400">
                <Upload size={22} />
                <span className="font-medium text-gray-200">Drop an image here or choose a file</span>
                <span>JPG, PNG, or WebP — maximum 8 MB</span>
              </span>
            </label>
          </div>

          {form.featured_image && (
            <div className="flex items-end gap-3">
              <img src={form.featured_image} alt="Featured image preview" className="h-32 w-52 object-cover rounded-lg border border-gray-700" />
              <button type="button" onClick={() => setForm(current => ({ ...current, featured_image: '' }))}
                className="inline-flex items-center gap-1.5 rounded-lg border border-gray-700 px-3 py-2 text-sm text-gray-300 hover:border-red-500 hover:text-red-300">
                <ImageIcon size={14} /> Remove image
              </button>
            </div>
          )}

          <Textarea label="Excerpt" value={form.excerpt}
            onChange={e => setForm(f => ({ ...f, excerpt: e.target.value }))}
            placeholder="Short article summary..." rows={2} />

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1.5">Content *</label>
            <textarea
              value={form.content}
              onChange={e => setForm(f => ({ ...f, content: e.target.value }))}
              placeholder="Write your article content here... (HTML supported)"
              rows={10}
              className="w-full bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-500 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-red-500 resize-y font-mono"
            />
            <p className="text-xs text-gray-500 mt-1">HTML is supported. Use &lt;h2&gt;, &lt;p&gt;, &lt;strong&gt; tags, etc.</p>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Select label="Category" value={form.category_id}
              onChange={e => setForm(f => ({ ...f, category_id: e.target.value }))}
              options={[{ value: '', label: 'Select category' }, ...categories.map(c => ({ value: c.id, label: c.name }))]} />
            <Select label="Status" value={form.status}
              onChange={e => setForm(f => ({ ...f, status: e.target.value as 'draft' | 'published' }))}
              options={[{ value: 'draft', label: 'Draft' }, { value: 'published', label: 'Published' }]} />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <label className="flex items-center gap-3 bg-gray-800 border border-gray-700 rounded-lg px-4 py-3 cursor-pointer">
              <input type="checkbox" checked={form.is_breaking}
                onChange={e => setForm(f => ({ ...f, is_breaking: e.target.checked }))}
                className="w-4 h-4 accent-red-600" />
              <span className="text-sm text-gray-200 font-medium">Breaking news</span>
            </label>
            <label className="flex items-center gap-3 bg-gray-800 border border-gray-700 rounded-lg px-4 py-3 cursor-pointer">
              <input type="checkbox" checked={form.is_featured}
                onChange={e => setForm(f => ({ ...f, is_featured: e.target.checked }))}
                className="w-4 h-4 accent-amber-500" />
              <span className="text-sm text-gray-200 font-medium">Featured / Top story</span>
            </label>
          </div>

          <Input label="Tags (comma-separated)" value={form.tags.join(', ')}
            onChange={e => setForm(f => ({ ...f, tags: e.target.value.split(',').map(s => s.trim()).filter(Boolean) }))}
            placeholder="bangladesh, politics, breaking" />

          <div className="space-y-3 border-t border-gray-800 pt-4">
            <p className="text-sm font-medium text-gray-300">SEO Settings</p>
            <Input label="SEO Title" value={form.seo_title}
              onChange={e => setForm(f => ({ ...f, seo_title: e.target.value }))} />
            <Textarea label="SEO Description" value={form.seo_description}
              onChange={e => setForm(f => ({ ...f, seo_description: e.target.value }))}
              placeholder="Meta description (150-160 characters)" rows={2} />
          </div>

          <div className="flex gap-3 pt-2">
            <Button onClick={handleSave} loading={loading} className="flex-1">
              {editingPost ? 'Update Article' : 'Create Article'}
            </Button>
            <Button variant="outline" onClick={() => setIsModalOpen(false)}>Cancel</Button>
          </div>
        </div>
      </Modal>

      {/* Delete Confirm */}
      <Modal isOpen={!!deleteId} onClose={() => setDeleteId(null)} title="Confirm Delete" size="sm">
        <p className="text-gray-300 mb-4">Are you sure you want to delete this article?</p>
        <div className="flex gap-3">
          <Button variant="danger" onClick={() => deleteId && handleDelete(deleteId)} className="flex-1">Delete</Button>
          <Button variant="outline" onClick={() => setDeleteId(null)}>Cancel</Button>
        </div>
      </Modal>
    </AdminLayout>
  );
};
