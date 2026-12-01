import React, { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, Tag } from 'lucide-react';
import { AdminLayout } from './AdminLayout';
import { Modal } from '../../components/ui/Modal';
import { Button } from '../../components/ui/Button';
import { Input, Textarea } from '../../components/ui/Input';
import { supabaseService } from '../../lib/supabaseService';
import type { Category } from '../../lib/supabase';
import toast from 'react-hot-toast';

const PRESET_COLORS = [
  '#ef4444', '#f97316', '#eab308', '#22c55e', '#06b6d4',
  '#6366f1', '#8b5cf6', '#ec4899', '#10b981', '#3b82f6',
];

export const CategoryManager: React.FC = () => {
  const [categories, setCategories] = useState<Category[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCat, setEditingCat] = useState<Category | null>(null);
  const [form, setForm] = useState({ name: '', slug: '', description: '', color: '#ef4444' });
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    void loadCategories();
  }, []);

  const loadCategories = async () => {
    try {
      setCategories(await supabaseService.getCategories());
    } catch (error) {
      console.error(error);
      toast.error('Failed to load categories');
    }
  };

  const openAdd = () => {
    setEditingCat(null);
    setForm({ name: '', slug: '', description: '', color: '#ef4444' });
    setIsModalOpen(true);
  };

  const openEdit = (cat: Category) => {
    setEditingCat(cat);
    setForm({ name: cat.name, slug: cat.slug, description: cat.description, color: cat.color });
    setIsModalOpen(true);
  };

  const makeSlug = (value: string) => value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

  const handleSave = async () => {
    if (!form.name.trim()) { toast.error('Name is required'); return; }
    setLoading(true);
    const slug = makeSlug(form.slug || form.name);

    try {
      if (editingCat) {
        const updated = await supabaseService.updateCategory(editingCat.id, { ...form, slug });
        setCategories(current => current.map(category => category.id === updated.id ? updated : category));
        toast.success('Category updated!');
      } else {
        const created = await supabaseService.createCategory({ ...form, slug });
        setCategories(current => [...current, created].sort((a, b) => a.name.localeCompare(b.name)));
        toast.success('Category added!');
      }
      setIsModalOpen(false);
    } catch (error) {
      console.error(error);
      toast.error(error instanceof Error ? error.message : 'Failed to save category');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    setLoading(true);
    try {
      await supabaseService.deleteCategory(id);
      setCategories(current => current.filter(category => category.id !== id));
      setDeleteId(null);
      toast.success('Category deleted!');
    } catch (error) {
      console.error(error);
      toast.error(error instanceof Error ? error.message : 'Failed to delete category');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AdminLayout>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-black text-white">Categories</h2>
          <p className="text-gray-400 text-sm">{categories.length} categories</p>
        </div>
        <Button onClick={openAdd}><Plus size={16} /> Add Category</Button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {categories.map(cat => (
          <div key={cat.id}
            className="bg-gray-900 border border-gray-800 rounded-xl p-5 hover:border-gray-700 transition-colors"
            style={{ borderLeftColor: cat.color, borderLeftWidth: 3 }}>
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ backgroundColor: `${cat.color}20` }}>
                  <Tag size={16} style={{ color: cat.color }} />
                </div>
                <div>
                  <h3 className="font-semibold text-white">{cat.name}</h3>
                  <p className="text-xs text-gray-500">/{cat.slug}</p>
                </div>
              </div>
              <div className="flex items-center gap-1">
                <button onClick={() => openEdit(cat)}
                  className="p-1.5 text-gray-400 hover:text-blue-400 hover:bg-blue-900/20 rounded-lg transition-colors">
                  <Edit2 size={14} />
                </button>
                <button onClick={() => setDeleteId(cat.id)}
                  className="p-1.5 text-gray-400 hover:text-red-400 hover:bg-red-900/20 rounded-lg transition-colors">
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
            {cat.description && (
              <p className="text-sm text-gray-400 mb-3 line-clamp-2">{cat.description}</p>
            )}
            <div className="flex items-center justify-between">
              <span className="text-xs text-gray-500">{cat.post_count || 0} posts</span>
              <div className="w-5 h-5 rounded-full border-2 border-gray-700" style={{ backgroundColor: cat.color }} />
            </div>
          </div>
        ))}
      </div>

      {categories.length === 0 && (
        <div className="text-center py-16 text-gray-500">
          <Tag size={40} className="mx-auto mb-3" />
          <p>No categories yet. Add one!</p>
        </div>
      )}

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)}
        title={editingCat ? 'Edit Category' : 'Add Category'} size="sm">
        <div className="space-y-4">
          <Input label="Category Name *" value={form.name}
            onChange={e => setForm(f => ({ ...f, name: e.target.value, slug: makeSlug(e.target.value) }))}
            placeholder="e.g. Action" />
          <Input label="Slug" value={form.slug}
            onChange={e => setForm(f => ({ ...f, slug: e.target.value }))} placeholder="action" />
          <Textarea label="Description" value={form.description}
            onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
            placeholder="Short category description" rows={2} />
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">Color</label>
            <div className="flex items-center gap-2 flex-wrap">
              {PRESET_COLORS.map(c => (
                <button key={c} onClick={() => setForm(f => ({ ...f, color: c }))}
                  className={`w-7 h-7 rounded-full border-2 transition-transform hover:scale-110 ${form.color === c ? 'border-white scale-110' : 'border-transparent'}`}
                  style={{ backgroundColor: c }} />
              ))}
              <input type="color" value={form.color} onChange={e => setForm(f => ({ ...f, color: e.target.value }))}
                className="w-7 h-7 rounded cursor-pointer bg-transparent border-0" title="Custom color" />
            </div>
          </div>
          <div className="flex gap-3">
            <Button onClick={handleSave} loading={loading} className="flex-1">
              {editingCat ? 'Update' : 'Add Category'}
            </Button>
            <Button variant="outline" onClick={() => setIsModalOpen(false)}>Cancel</Button>
          </div>
        </div>
      </Modal>

      <Modal isOpen={!!deleteId} onClose={() => setDeleteId(null)} title="Confirm Delete" size="sm">
        <p className="text-gray-300 mb-4">Delete this category? Posts in this category won't be deleted.</p>
        <div className="flex gap-3">
          <Button variant="danger" onClick={() => deleteId && handleDelete(deleteId)} className="flex-1">Delete</Button>
          <Button variant="outline" onClick={() => setDeleteId(null)}>Cancel</Button>
        </div>
      </Modal>
    </AdminLayout>
  );
};
