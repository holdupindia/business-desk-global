'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Save, CheckCircle, AlertTriangle, Settings } from 'lucide-react';

export default function SettingsForm({ initialSettings }: { initialSettings: Record<string, string> }) {
  const router = useRouter();
  const [formData, setFormData] = useState({
    publicationName: initialSettings.publicationName || 'Business Desk Global',
    tagline: initialSettings.tagline || 'Global Business News, Markets & Insights',
    defaultEdition: initialSettings.defaultEdition || 'Global Edition',
    contactEmail: initialSettings.contactEmail || 'editorial@businessdesk.global',
  });

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError('');
    setSuccess('');

    try {
      const res = await fetch('/api/admin/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to save settings');
      }

      setSuccess('Portal settings updated successfully.');
      router.refresh();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSave} className="bg-white p-6 border border-neutral-300 rounded-xs shadow-xs space-y-5 max-w-3xl">
      {error && (
        <div className="bg-purple-50 border-l-4 border-[#70007A] p-3 text-xs text-purple-950 font-bold flex items-center gap-2">
          <AlertTriangle size={16} />
          <span>{error}</span>
        </div>
      )}
      {success && (
        <div className="bg-emerald-50 border-l-4 border-emerald-600 p-3 text-xs text-emerald-900 font-bold flex items-center gap-2">
          <CheckCircle size={16} />
          <span>{success}</span>
        </div>
      )}

      <div>
        <label className="block text-xs font-bold uppercase tracking-wider text-neutral-800 mb-1.5">
          Publication Name *
        </label>
        <input
          type="text"
          required
          value={formData.publicationName}
          onChange={(e) => setFormData({ ...formData, publicationName: e.target.value })}
          className="w-full border border-neutral-300 rounded-xs px-3 py-2 text-sm text-neutral-900 font-bold focus:outline-none focus:border-[#70007A]"
        />
      </div>

      <div>
        <label className="block text-xs font-bold uppercase tracking-wider text-neutral-800 mb-1.5">
          Editorial Tagline *
        </label>
        <input
          type="text"
          required
          value={formData.tagline}
          onChange={(e) => setFormData({ ...formData, tagline: e.target.value })}
          className="w-full border border-neutral-300 rounded-xs px-3 py-2 text-sm text-neutral-900 focus:outline-none focus:border-[#70007A]"
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-neutral-800 mb-1.5">
            Default Edition
          </label>
          <input
            type="text"
            value={formData.defaultEdition}
            onChange={(e) => setFormData({ ...formData, defaultEdition: e.target.value })}
            className="w-full border border-neutral-300 rounded-xs px-3 py-2 text-sm text-neutral-900 focus:outline-none focus:border-[#70007A]"
          />
        </div>

        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-neutral-800 mb-1.5">
            Contact Email *
          </label>
          <input
            type="email"
            required
            value={formData.contactEmail}
            onChange={(e) => setFormData({ ...formData, contactEmail: e.target.value })}
            className="w-full border border-neutral-300 rounded-xs px-3 py-2 text-sm text-neutral-900 focus:outline-none focus:border-[#70007A]"
          />
        </div>
      </div>

      <div className="pt-3 border-t border-neutral-200">
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 bg-[#70007A] hover:bg-[#590061] text-white font-bold text-xs uppercase tracking-wider px-5 py-2.5 rounded-xs transition shadow-xs disabled:opacity-50"
        >
          <Save size={14} />
          <span>{saving ? 'Saving...' : 'Update Settings'}</span>
        </button>
      </div>
    </form>
  );
}

