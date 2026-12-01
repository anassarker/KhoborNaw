import React, { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, Briefcase } from 'lucide-react';
import { AdminLayout } from './AdminLayout';
import { Modal } from '../../components/ui/Modal';
import { Button } from '../../components/ui/Button';
import { Input, Textarea } from '../../components/ui/Input';
import { supabaseService } from '../../lib/supabaseService';
import type { Job } from '../../lib/supabase';
import toast from 'react-hot-toast';

const emptyForm = {
  title: '', organization: '', slug: '', description: '',
  total_posts: '', deadline: '', apply_url: '', details_url: '', status: 'published' as 'draft' | 'published',
};

export const JobsManager: React.FC = () => {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editing, setEditing] = useState<Job | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => { void loadJobs(); }, []);

  const loadJobs = async () => {
    try {
      setJobs(await supabaseService.getJobs(false));
    } catch (error) {
      console.error(error);
      toast.error('Failed to load jobs');
    }
  };

  const makeSlug = (value: string) => value.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

  const openAdd = () => { setEditing(null); setForm(emptyForm); setIsModalOpen(true); };

  const openEdit = (job: Job) => {
    setEditing(job);
    setForm({
      title: job.title, organization: job.organization, slug: job.slug,
      description: job.description, total_posts: job.total_posts != null ? String(job.total_posts) : '',
      deadline: job.deadline, apply_url: job.apply_url, details_url: job.details_url, status: job.status,
    });
    setIsModalOpen(true);
  };

  const handleSave = async () => {
    if (!form.title.trim() || !form.organization.trim() || !form.deadline) {
      toast.error('Title, organization and deadline are required');
      return;
    }
    setLoading(true);
    const payload = {
      title: form.title.trim(),
      organization: form.organization.trim(),
      slug: makeSlug(form.slug || form.title),
      description: form.description,
      total_posts: form.total_posts ? Number(form.total_posts) : null,
      deadline: form.deadline,
      apply_url: form.apply_url.trim(),
      details_url: form.details_url.trim(),
      status: form.status,
    };
    try {
      if (editing) {
        const updated = await supabaseService.updateJob(editing.id, payload);
        setJobs(current => current.map(j => j.id === updated.id ? updated : j));
        toast.success('Job updated!');
      } else {
        const created = await supabaseService.createJob(payload);
        setJobs(current => [...current, created].sort((a, b) => a.deadline.localeCompare(b.deadline)));
        toast.success('Job circular added!');
      }
      setIsModalOpen(false);
    } catch (error) {
      console.error(error);
      toast.error(error instanceof Error ? error.message : 'Failed to save job');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    setLoading(true);
    try {
      await supabaseService.deleteJob(id);
      setJobs(current => current.filter(j => j.id !== id));
      setDeleteId(null);
      toast.success('Job deleted!');
    } catch (error) {
      console.error(error);
      toast.error(error instanceof Error ? error.message : 'Failed to delete job');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AdminLayout>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-black text-white">Job Circulars</h2>
          <p className="text-gray-400 text-sm">{jobs.length} circulars</p>
        </div>
        <Button onClick={openAdd}><Plus size={16} /> Add Circular</Button>
      </div>

      <div className="space-y-3">
        {jobs.map(job => (
          <div key={job.id} className="bg-gray-900 border border-gray-800 rounded-xl p-4 flex items-center gap-4 hover:border-gray-700 transition-colors">
            <div className="w-10 h-10 bg-emerald-600/15 rounded-lg flex items-center justify-center flex-shrink-0">
              <Briefcase size={18} className="text-emerald-400" />
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="font-semibold text-white truncate">{job.title}</h3>
              <p className="text-xs text-gray-500">
                {job.organization} • Deadline: {job.deadline}
                {job.total_posts != null ? ` • ${job.total_posts} posts` : ''} • {job.status}
              </p>
            </div>
            <button onClick={() => openEdit(job)} className="p-2 text-gray-400 hover:text-blue-400 hover:bg-blue-900/20 rounded-lg transition-colors">
              <Edit2 size={15} />
            </button>
            <button onClick={() => setDeleteId(job.id)} className="p-2 text-gray-400 hover:text-red-400 hover:bg-red-900/20 rounded-lg transition-colors">
              <Trash2 size={15} />
            </button>
          </div>
        ))}
      </div>

      {jobs.length === 0 && (
        <div className="text-center py-16 text-gray-500">
          <Briefcase size={40} className="mx-auto mb-3" />
          <p>No job circulars yet. Add one!</p>
        </div>
      )}

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={editing ? 'Edit Circular' : 'Add Job Circular'} size="lg">
        <div className="space-y-4">
          <Input label="Job Title *" value={form.title}
            onChange={e => setForm(f => ({ ...f, title: e.target.value, slug: makeSlug(e.target.value) }))}
            placeholder="e.g. বাংলাদেশ ব্যাংকে অফিসার পদে নিয়োগ" />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input label="Organization *" value={form.organization}
              onChange={e => setForm(f => ({ ...f, organization: e.target.value }))} placeholder="e.g. বাংলাদেশ ব্যাংক" />
            <Input label="Slug" value={form.slug}
              onChange={e => setForm(f => ({ ...f, slug: e.target.value }))} placeholder="bangladesh-bank-officer" />
            <Input label="Total Posts" type="number" value={form.total_posts}
              onChange={e => setForm(f => ({ ...f, total_posts: e.target.value }))} placeholder="e.g. 200" />
            <Input label="Application Deadline *" type="date" value={form.deadline}
              onChange={e => setForm(f => ({ ...f, deadline: e.target.value }))} />
            <Input label="Apply Link (URL)" value={form.apply_url}
              onChange={e => setForm(f => ({ ...f, apply_url: e.target.value }))} placeholder="https://..." />
            <Input label="Official Circular / Details Link (URL)" value={form.details_url}
              onChange={e => setForm(f => ({ ...f, details_url: e.target.value }))} placeholder="https://... (PDF link)" />
          </div>
          <Textarea label="Description (বিস্তারিত)" value={form.description}
            onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
            placeholder="যোগ্যতা, বেতন, আবেদনের নিয়ম ইত্যাদি বিস্তারিত লিখুন" rows={6} />
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">Status</label>
            <select
              value={form.status}
              onChange={e => setForm(f => ({ ...f, status: e.target.value as 'draft' | 'published' }))}
              className="w-full bg-gray-800 border border-gray-700 rounded-lg text-sm text-white px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-red-500"
            >
              <option value="published">Published</option>
              <option value="draft">Draft</option>
            </select>
          </div>
          <div className="flex gap-3">
            <Button onClick={handleSave} loading={loading} className="flex-1">{editing ? 'Update' : 'Add Circular'}</Button>
            <Button variant="outline" onClick={() => setIsModalOpen(false)}>Cancel</Button>
          </div>
        </div>
      </Modal>

      <Modal isOpen={!!deleteId} onClose={() => setDeleteId(null)} title="Confirm Delete" size="sm">
        <p className="text-gray-300 mb-4">Delete this job circular?</p>
        <div className="flex gap-3">
          <Button variant="danger" onClick={() => deleteId && handleDelete(deleteId)} className="flex-1">Delete</Button>
          <Button variant="outline" onClick={() => setDeleteId(null)}>Cancel</Button>
        </div>
      </Modal>
    </AdminLayout>
  );
};

export default JobsManager;
