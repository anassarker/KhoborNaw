import React, { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, Megaphone, ToggleLeft, ToggleRight } from 'lucide-react';
import { AdminLayout } from './AdminLayout';
import { Modal } from '../../components/ui/Modal';
import { Button } from '../../components/ui/Button';
import { Input, Select } from '../../components/ui/Input';
import { contentService } from '../../lib/contentService';
import type { Ad } from '../../lib/supabase';
import toast from 'react-hot-toast';

const positions = [
  { value: 'header', label: 'Header (728×90)', description: 'Displays at the top of all pages' },
  { value: 'sidebar', label: 'Sidebar (300×250)', description: 'Displays in the sidebar' },
  { value: 'footer', label: 'Footer (728×90)', description: 'Displays at the bottom of all pages' },
  { value: 'in-content', label: 'In-Content', description: 'Displays within article content' },
];

export const AdsManager: React.FC = () => {
  const [ads, setAds] = useState<Ad[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingAd, setEditingAd] = useState<Ad | null>(null);
  const [form, setForm] = useState({ name: '', code: '', position: 'header' as Ad['position'] });
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    contentService.getAds().then(setAds);
  }, []);

  const openAdd = () => {
    setEditingAd(null);
    setForm({ name: '', code: '', position: 'header' });
    setIsModalOpen(true);
  };

  const openEdit = (ad: Ad) => {
    setEditingAd(ad);
    setForm({ name: ad.name, code: ad.code, position: ad.position });
    setIsModalOpen(true);
  };

  const handleSave = async () => {
    if (!form.name.trim() || !form.code.trim()) { toast.error('Name and code are required'); return; }
    setLoading(true);

    try {
      if (editingAd) {
        const updatedAd = await contentService.updateAd(editingAd.id, form);
        setAds(prev => prev.map(a => a.id === editingAd.id ? updatedAd : a));
        toast.success('Ad updated!');
      } else {
        const newAd = await contentService.createAd({ ...form, is_active: true });
        setAds(prev => [newAd, ...prev]);
        toast.success('Ad added!');
      }
      setIsModalOpen(false);
    } catch (err) {
      console.error(err);
      toast.error('Ad save failed. Check the Supabase ads table.');
    } finally {
      setLoading(false);
    }
  };

  const toggleActive = async (ad: Ad) => {
    try {
      const updatedAd = await contentService.updateAd(ad.id, { is_active: !ad.is_active });
      setAds(prev => prev.map(a => a.id === ad.id ? updatedAd : a));
      toast.success(ad.is_active ? 'Ad disabled' : 'Ad enabled');
    } catch (err) {
      console.error(err);
      toast.error('Ad status update failed');
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await contentService.deleteAd(id);
      setAds(prev => prev.filter(a => a.id !== id));
      setDeleteId(null);
      toast.success('Ad deleted!');
    } catch (err) {
      console.error(err);
      toast.error('Ad delete failed');
    }
  };

  const positionColorMap: Record<string, string> = {
    header: 'bg-blue-900/30 text-blue-400 border-blue-800/50',
    sidebar: 'bg-purple-900/30 text-purple-400 border-purple-800/50',
    footer: 'bg-green-900/30 text-green-400 border-green-800/50',
    'in-content': 'bg-orange-900/30 text-orange-400 border-orange-800/50',
  };

  return (
    <AdminLayout>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-black text-white">Advertisement Manager</h2>
          <p className="text-gray-400 text-sm">Manage your ad placements</p>
        </div>
        <Button onClick={openAdd}><Plus size={16} /> Add Ad</Button>
      </div>

      {/* Info Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
        {positions.map(pos => {
          const count = ads.filter(a => a.position === pos.value).length;
          const active = ads.filter(a => a.position === pos.value && a.is_active).length;
          return (
            <div key={pos.value} className="bg-gray-900 border border-gray-800 rounded-xl p-4">
              <p className="text-xs text-gray-500 mb-1">{pos.label}</p>
              <p className="text-2xl font-black text-white">{count}</p>
              <p className="text-xs text-green-400 mt-0.5">{active} active</p>
            </div>
          );
        })}
      </div>

      {/* Ad Network Quick Setup */}
      <div className="bg-gray-900 border border-gray-800 rounded-xl p-6 mb-6">
        <h3 className="font-semibold text-white mb-4 flex items-center gap-2">
          <Megaphone size={16} className="text-orange-400" />
          Quick Ad Network Setup
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[
            {
              name: 'Google AdSense',
              desc: 'Paste your AdSense code snippet. Usually starts with <ins class="adsbygoogle"...',
              color: 'blue',
              example: '<ins class="adsbygoogle" data-ad-client="ca-pub-XXXX" data-ad-slot="XXXX"></ins>',
            },
            {
              name: 'Adsterra',
              desc: 'Paste your Adsterra script tag from your publisher dashboard.',
              color: 'purple',
              example: '<script src="//cdn.adsterra.com/..."></script>',
            },
            {
              name: 'Custom HTML',
              desc: 'Paste any custom HTML/JS ad code from any ad network.',
              color: 'green',
              example: '<div id="my-ad">...</div><script>...</script>',
            },
          ].map(network => (
            <div key={network.name} className={`bg-${network.color}-900/20 border border-${network.color}-800/30 rounded-xl p-4`}>
              <h4 className={`font-semibold text-${network.color}-300 mb-2`}>{network.name}</h4>
              <p className="text-xs text-gray-400 mb-3">{network.desc}</p>
              <code className="text-xs text-gray-500 bg-gray-800 rounded p-2 block truncate">{network.example}</code>
            </div>
          ))}
        </div>
      </div>

      {/* Ads List */}
      <div className="space-y-3">
        {ads.map(ad => (
          <div key={ad.id}
            className={`bg-gray-900 border rounded-xl p-5 transition-all ${ad.is_active ? 'border-gray-700' : 'border-gray-800 opacity-60'}`}>
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-2">
                  <h3 className="font-semibold text-white">{ad.name}</h3>
                  <span className={`text-xs px-2 py-0.5 rounded-full border ${positionColorMap[ad.position]}`}>
                    {ad.position}
                  </span>
                  {ad.is_active && (
                    <span className="text-xs text-green-400 bg-green-900/20 px-2 py-0.5 rounded-full">Active</span>
                  )}
                </div>
                <code className="text-xs text-gray-500 bg-gray-800 rounded-lg p-2 block truncate max-w-full">
                  {ad.code.substring(0, 100)}...
                </code>
              </div>
              <div className="flex items-center gap-2 flex-shrink-0">
                <button onClick={() => toggleActive(ad)}
                  className={`p-1.5 rounded-lg transition-colors ${ad.is_active ? 'text-green-400 hover:bg-green-900/20' : 'text-gray-500 hover:bg-gray-700'}`}>
                  {ad.is_active ? <ToggleRight size={20} /> : <ToggleLeft size={20} />}
                </button>
                <button onClick={() => openEdit(ad)}
                  className="p-1.5 text-gray-400 hover:text-blue-400 hover:bg-blue-900/20 rounded-lg transition-colors">
                  <Edit2 size={15} />
                </button>
                <button onClick={() => setDeleteId(ad.id)}
                  className="p-1.5 text-gray-400 hover:text-red-400 hover:bg-red-900/20 rounded-lg transition-colors">
                  <Trash2 size={15} />
                </button>
              </div>
            </div>
          </div>
        ))}

        {ads.length === 0 && (
          <div className="text-center py-16 text-gray-500">
            <Megaphone size={40} className="mx-auto mb-3" />
            <p>No ads configured. Add one to start monetizing!</p>
          </div>
        )}
      </div>

      {/* Modal */}
      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)}
        title={editingAd ? 'Edit Advertisement' : 'Add Advertisement'} size="lg">
        <div className="space-y-4">
          <Input label="Ad Name *" value={form.name}
            onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
            placeholder="e.g. Header Banner - AdSense" />

          <Select label="Position" value={form.position}
            onChange={e => setForm(f => ({ ...f, position: e.target.value as Ad['position'] }))}
            options={positions.map(p => ({ value: p.value, label: p.label }))} />

          {positions.find(p => p.value === form.position) && (
            <div className="bg-blue-900/20 border border-blue-800/30 rounded-lg p-3">
              <p className="text-xs text-blue-300">
                💡 {positions.find(p => p.value === form.position)?.description}
              </p>
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1.5">Ad Code *</label>
            <textarea
              value={form.code}
              onChange={e => setForm(f => ({ ...f, code: e.target.value }))}
              placeholder="Paste your ad code here (HTML/JavaScript)..."
              rows={8}
              className="w-full bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-500 px-4 py-2.5 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-red-500 resize-y"
            />
          </div>

          {/* Preview */}
          {form.code && (
            <div className="border border-gray-700 rounded-lg overflow-hidden">
              <div className="bg-gray-800 px-3 py-2 text-xs text-gray-400">Preview (live rendering)</div>
              <div className="p-4" dangerouslySetInnerHTML={{ __html: form.code }} />
            </div>
          )}

          <div className="flex gap-3">
            <Button onClick={handleSave} loading={loading} className="flex-1">
              {editingAd ? 'Update Ad' : 'Add Ad'}
            </Button>
            <Button variant="outline" onClick={() => setIsModalOpen(false)}>Cancel</Button>
          </div>
        </div>
      </Modal>

      <Modal isOpen={!!deleteId} onClose={() => setDeleteId(null)} title="Confirm Delete" size="sm">
        <p className="text-gray-300 mb-4">Delete this advertisement?</p>
        <div className="flex gap-3">
          <Button variant="danger" onClick={() => deleteId && handleDelete(deleteId)} className="flex-1">Delete</Button>
          <Button variant="outline" onClick={() => setDeleteId(null)}>Cancel</Button>
        </div>
      </Modal>
    </AdminLayout>
  );
};
