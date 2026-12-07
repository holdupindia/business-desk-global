'use client';

import { useEffect, useState } from 'react';

type FounderItem = {
  id: string;
  recordId: string;
  slug: string;
  name: string;
  role: string;
  company: string;
  industry: string;
  stage: string;
  location: string;
  portrait: string;
  quote: string;
  descriptor: string;
  featuredInHero: boolean;
  featuredInClub: boolean;
  published: boolean;
  sortOrder: number;
};

type ApplicationItem = {
  id: string;
  enquiryType: string;
  name: string;
  email: string;
  phone: string;
  company: string;
  message: string;
  status: string;
  createdAt: string;
};

export default function AdminFoundersPage() {
  const [tab, setTab] = useState<'founders' | 'applications'>('founders');
  const [founders, setFounders] = useState<FounderItem[]>([]);
  const [applications, setApplications] = useState<ApplicationItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [name, setName] = useState('');
  const [role, setRole] = useState('Founder');
  const [company, setCompany] = useState('');
  const [industry, setIndustry] = useState('Technology & AI');
  const [stage, setStage] = useState('Early Stage');
  const [location, setLocation] = useState('India');
  const [portrait, setPortrait] = useState('/images/founders/kumaresh-singha.jpg');
  const [youtubeUrl, setYoutubeUrl] = useState('');
  const [uploadingImg, setUploadingImg] = useState(false);
  const [quote, setQuote] = useState('');
  const [quoteHighlight, setQuoteHighlight] = useState('');
  const [descriptor, setDescriptor] = useState('');
  const [bio, setBio] = useState('');
  const [themes, setThemes] = useState('');
  const [milestones, setMilestones] = useState([{ year: '2026', event: '' }]);
  const [writtenProfile, setWrittenProfile] = useState('');
  const [featuredInHero, setFeaturedInHero] = useState(false);

  async function compressImage(file: File): Promise<File> {
    return new Promise((resolve) => {
      const img = new Image();
      const url = URL.createObjectURL(file);
      img.onload = () => {
        URL.revokeObjectURL(url);
        const maxW = 1000;
        const scale = img.width > maxW ? maxW / img.width : 1;
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(file);
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        canvas.toBlob(
          (blob) => {
            if (!blob) {
              resolve(file);
              return;
            }
            resolve(
              new File([blob], file.name.replace(/\.[^.]+$/, '.jpg'), {
                type: 'image/jpeg',
              })
            );
          },
          'image/jpeg',
          0.82
        );
      };
      img.onerror = () => resolve(file);
      img.src = url;
    });
  }

  async function handlePortraitUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingImg(true);
    try {
      const compressed = await compressImage(file);
      const formData = new FormData();
      formData.append('file', compressed);
      const res = await fetch('/api/admin/media/upload', {
        method: 'POST',
        body: formData,
      });
      if (res.ok) {
        const data = await res.json();
        if (data.url) setPortrait(data.url);
      }
    } finally {
      setUploadingImg(false);
    }
  }

  async function loadData() {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/founders');
      if (res.ok) {
        const data = await res.json();
        setFounders(data.founders || []);
        setApplications(data.applications || []);
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  function openCreateDrawer() {
    setEditingId(null);
    setName('');
    setRole('Founder');
    setCompany('');
    setIndustry('Technology & AI');
    setStage('Early Stage');
    setLocation('India');
    setPortrait('/images/founders/kumaresh-singha.jpg');
    setYoutubeUrl('');
    setQuote('');
    setQuoteHighlight('');
    setDescriptor('');
    setBio('');
    setThemes('');
    setMilestones([{ year: '2026', event: '' }]);
    setWrittenProfile('');
    setFeaturedInHero(false);
    setDrawerOpen(true);
  }

  function openEditDrawer(f: FounderItem) {
    setEditingId(f.id);
    setName(f.name);
    setRole(f.role);
    setCompany(f.company);
    setIndustry(f.industry);
    setStage(f.stage);
    setLocation(f.location);
    setPortrait(f.portrait);
    setYoutubeUrl((f as FounderItem & { youtubeUrl?: string }).youtubeUrl || '');
    setQuote(f.quote);
    setQuoteHighlight('');
    setDescriptor(f.descriptor);
    setBio('');
    setThemes('');
    setMilestones([{ year: '2026', event: '' }]);
    setWrittenProfile('');
    setFeaturedInHero(f.featuredInHero);
    setDrawerOpen(true);
  }

  async function handleCreateFounder(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim() || !company.trim() || !descriptor.trim()) return;
    setCreating(true);
    try {
      const url = editingId
        ? `/api/admin/founders/${editingId}`
        : '/api/admin/founders';
      const method = editingId ? 'PATCH' : 'POST';
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          role,
          company,
          industry,
          stage,
          location,
          portrait,
          youtubeUrl,
          quote,
          quoteHighlight,
          descriptor,
          bio,
          themes,
          milestones: milestones.filter((m) => m.year.trim() && m.event.trim()),
          writtenProfile,
          featuredInHero,
          featuredInClub: true,
          published: true,
        }),
      });
      if (res.ok) {
        setName('');
        setCompany('');
        setQuote('');
        setYoutubeUrl('');
        setQuoteHighlight('');
        setDescriptor('');
        setBio('');
        setThemes('');
        setMilestones([{ year: '2026', event: '' }]);
        setWrittenProfile('');
        setFeaturedInHero(false);
        setDrawerOpen(false);
        await loadData();
      }
    } finally {
      setCreating(false);
    }
  }

  async function toggleFlag(
    id: string,
    field: 'published' | 'featuredInHero' | 'featuredInClub',
    current: boolean
  ) {
    await fetch(`/api/admin/founders/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ [field]: !current }),
    });
    await loadData();
  }

  async function deleteFounder(id: string) {
    if (!confirm('Delete this founder profile?')) return;
    await fetch(`/api/admin/founders/${id}`, { method: 'DELETE' });
    await loadData();
  }

  async function updateAppStatus(id: string, status: string) {
    await fetch(`/api/admin/founders/applications/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    });
    await loadData();
  }

  return (
    <div className="space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-neutral-200 pb-5">
          <div>
            <h1 className="text-2xl font-bold text-neutral-900">
              THE FOUNDERS — Management
            </h1>
            <p className="text-sm text-neutral-500 mt-1">
              Manage founder profiles, hero/club visibility, and incoming applications.
            </p>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setTab('founders')}
              className={`px-4 py-2 text-xs font-semibold uppercase tracking-wider rounded border ${
                tab === 'founders'
                  ? 'bg-neutral-900 text-white border-neutral-900'
                  : 'bg-white text-neutral-700 border-neutral-300'
              }`}
            >
              Founders ({founders.length})
            </button>
            <button
              type="button"
              onClick={() => setTab('applications')}
              className={`px-4 py-2 text-xs font-semibold uppercase tracking-wider rounded border ${
                tab === 'applications'
                  ? 'bg-neutral-900 text-white border-neutral-900'
                  : 'bg-white text-neutral-700 border-neutral-300'
              }`}
            >
              Applications ({applications.length})
            </button>
            <button
              type="button"
              onClick={openCreateDrawer}
              className="px-4 py-2 text-xs font-semibold uppercase tracking-wider rounded bg-[#B08D57] text-[#0D0D0D] hover:bg-[#9c7a47] transition-colors"
            >
              + Add Founder
            </button>
          </div>
        </div>

        {loading ? (
          <p className="text-sm text-neutral-500">Loading...</p>
        ) : tab === 'founders' ? (
          <div className="space-y-4">
            <div className="grid gap-4">
              {founders.map((f) => (
                <div
                  key={f.id}
                  className="bg-white border border-neutral-200 rounded-lg p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="flex items-center gap-4">
                    <img
                      src={f.portrait}
                      alt={f.name}
                      className="h-14 w-12 object-cover rounded bg-neutral-900"
                    />
                    <div>
                      <div className="text-xs font-mono text-amber-700">
                        {f.recordId} · {f.industry}
                      </div>
                      <h3 className="font-semibold text-neutral-900">
                        {f.name}{' '}
                        <span className="text-neutral-500 font-normal">
                          — {f.role}, {f.company}
                        </span>
                      </h3>
                      <p className="text-xs text-neutral-500 line-clamp-1">
                        {f.descriptor}
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => toggleFlag(f.id, 'published', f.published)}
                      className={`px-3 py-1 rounded text-xs font-medium border ${
                        f.published
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          : 'bg-neutral-100 text-neutral-500 border-neutral-200'
                      }`}
                    >
                      {f.published ? 'Published' : 'Draft'}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        toggleFlag(f.id, 'featuredInHero', f.featuredInHero)
                      }
                      className={`px-3 py-1 rounded text-xs font-medium border ${
                        f.featuredInHero
                          ? 'bg-amber-50 text-amber-700 border-amber-200'
                          : 'bg-neutral-100 text-neutral-500 border-neutral-200'
                      }`}
                    >
                      Hero
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        toggleFlag(f.id, 'featuredInClub', f.featuredInClub)
                      }
                      className={`px-3 py-1 rounded text-xs font-medium border ${
                        f.featuredInClub
                          ? 'bg-purple-50 text-purple-700 border-purple-200'
                          : 'bg-neutral-100 text-neutral-500 border-neutral-200'
                      }`}
                    >
                      Club
                    </button>
                    <button
                      type="button"
                      onClick={() => openEditDrawer(f)}
                      className="px-3 py-1 rounded text-xs font-medium border border-neutral-300 text-neutral-700 hover:bg-neutral-100"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteFounder(f.id)}
                      className="px-3 py-1 rounded text-xs font-medium border border-red-200 text-red-600 hover:bg-red-50"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {applications.length === 0 ? (
              <p className="text-sm text-neutral-500">No applications yet.</p>
            ) : (
              applications.map((app) => (
                <div
                  key={app.id}
                  className="bg-white border border-neutral-200 rounded-lg p-5 space-y-2"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <span className="text-xs font-semibold uppercase tracking-wider text-amber-700">
                        {app.enquiryType}
                      </span>
                      <h3 className="font-semibold text-neutral-900">
                        {app.name} · {app.company}
                      </h3>
                      <p className="text-xs text-neutral-500">
                        {app.email} · {app.phone}
                      </p>
                    </div>
                    <select
                      value={app.status}
                      onChange={(e) => updateAppStatus(app.id, e.target.value)}
                      className="border border-neutral-300 rounded px-3 py-1.5 text-xs font-medium"
                    >
                      <option value="NEW">NEW</option>
                      <option value="REVIEWED">REVIEWED</option>
                      <option value="ARCHIVED">ARCHIVED</option>
                    </select>
                  </div>
                  {app.message && (
                    <p className="text-sm text-neutral-700 bg-neutral-50 p-3 rounded">
                      {app.message}
                    </p>
                  )}
                </div>
              ))
            )}
          </div>
        )}

        {/* Slide-in Drawer for Create / Edit Founder */}
        {drawerOpen && (
          <div className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-xs">
            <div className="w-full max-w-2xl bg-white h-full overflow-y-auto p-6 shadow-2xl space-y-5">
              <div className="flex items-center justify-between border-b border-neutral-200 pb-4">
                <h2 className="text-base font-bold uppercase tracking-wider text-neutral-900">
                  {editingId ? 'Edit Founder Profile' : 'Add New Founder Profile'}
                </h2>
                <button
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  className="text-sm text-neutral-500 hover:text-neutral-900 px-2 py-1"
                >
                  ✕ Close
                </button>
              </div>
              <form onSubmit={handleCreateFounder} className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <input
                    type="text"
                    required
                    placeholder="Full Name *"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="border border-neutral-300 rounded px-3 py-2 text-sm"
                  />
                  <input
                    type="text"
                    placeholder="Role (e.g. Founder)"
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                    className="border border-neutral-300 rounded px-3 py-2 text-sm"
                  />
                  <input
                    type="text"
                    required
                    placeholder="Company *"
                    value={company}
                    onChange={(e) => setCompany(e.target.value)}
                    className="border border-neutral-300 rounded px-3 py-2 text-sm"
                  />
                  <input
                    type="text"
                    placeholder="Industry"
                    value={industry}
                    onChange={(e) => setIndustry(e.target.value)}
                    className="border border-neutral-300 rounded px-3 py-2 text-sm"
                  />
                  <input
                    type="text"
                    placeholder="Stage (e.g. Early Stage)"
                    value={stage}
                    onChange={(e) => setStage(e.target.value)}
                    className="border border-neutral-300 rounded px-3 py-2 text-sm"
                  />
                  <input
                    type="text"
                    placeholder="Location (e.g. India)"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    className="border border-neutral-300 rounded px-3 py-2 text-sm"
                  />
                  <input
                    type="text"
                    placeholder="Hero Quote (Lead)"
                    value={quote}
                    onChange={(e) => setQuote(e.target.value)}
                    className="border border-neutral-300 rounded px-3 py-2 text-sm"
                  />
                  <input
                    type="text"
                    placeholder="Quote Highlight (Gold text)"
                    value={quoteHighlight}
                    onChange={(e) => setQuoteHighlight(e.target.value)}
                    className="border border-neutral-300 rounded px-3 py-2 text-sm"
                  />
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    placeholder="Portrait URL"
                    value={portrait}
                    onChange={(e) => setPortrait(e.target.value)}
                    className="w-full border border-neutral-300 rounded px-3 py-2 text-sm"
                  />
                  <label className="shrink-0 cursor-pointer bg-neutral-100 hover:bg-neutral-200 border border-neutral-300 rounded px-3 py-2 text-xs font-medium">
                    {uploadingImg ? 'Compressing...' : 'Upload'}
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handlePortraitUpload}
                      className="hidden"
                    />
                  </label>
                </div>
                <input
                  type="url"
                  placeholder="YouTube Video URL (e.g. https://www.youtube.com/watch?v=...)"
                  value={youtubeUrl}
                  onChange={(e) => setYoutubeUrl(e.target.value)}
                  className="w-full border border-neutral-300 rounded px-3 py-2 text-sm"
                />
                <input
                  type="text"
                  placeholder="Themes (comma-separated, e.g. Craftsmanship, Leadership)"
                  value={themes}
                  onChange={(e) => setThemes(e.target.value)}
                  className="w-full border border-neutral-300 rounded px-3 py-2 text-sm"
                />
                <input
                  type="text"
                  required
                  placeholder="Short Descriptor (1-2 lines for card) *"
                  value={descriptor}
                  onChange={(e) => setDescriptor(e.target.value)}
                  className="w-full border border-neutral-300 rounded px-3 py-2 text-sm"
                />
                <textarea
                  rows={2}
                  placeholder="Short Bio"
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  className="w-full border border-neutral-300 rounded px-3 py-2 text-sm"
                />
                <textarea
                  rows={3}
                  placeholder="Written Profile (separate paragraphs with a blank line)"
                  value={writtenProfile}
                  onChange={(e) => setWrittenProfile(e.target.value)}
                  className="w-full border border-neutral-300 rounded px-3 py-2 text-sm"
                />
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold uppercase tracking-wider text-neutral-600">
                      Milestones
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setMilestones((prev) => [...prev, { year: '', event: '' }])
                      }
                      className="text-xs text-amber-700 hover:underline"
                    >
                      + Add Milestone
                    </button>
                  </div>
                  {milestones.map((m, idx) => (
                    <div key={idx} className="flex gap-2">
                      <input
                        type="text"
                        placeholder="Year"
                        value={m.year}
                        onChange={(e) =>
                          setMilestones((prev) =>
                            prev.map((item, i) =>
                              i === idx ? { ...item, year: e.target.value } : item
                            )
                          )
                        }
                        className="w-24 border border-neutral-300 rounded px-3 py-1.5 text-sm"
                      />
                      <input
                        type="text"
                        placeholder="Milestone event..."
                        value={m.event}
                        onChange={(e) =>
                          setMilestones((prev) =>
                            prev.map((item, i) =>
                              i === idx ? { ...item, event: e.target.value } : item
                            )
                          )
                        }
                        className="w-full border border-neutral-300 rounded px-3 py-1.5 text-sm"
                      />
                    </div>
                  ))}
                </div>
                <div className="flex items-center justify-between pt-2">
                  <label className="inline-flex items-center gap-2 text-sm text-neutral-700">
                    <input
                      type="checkbox"
                      checked={featuredInHero}
                      onChange={(e) => setFeaturedInHero(e.target.checked)}
                    />
                    Feature in Hero Banner
                  </label>
                  <button
                    type="submit"
                    disabled={creating}
                    className="bg-neutral-900 text-white px-5 py-2 rounded text-xs font-semibold uppercase tracking-wider hover:bg-neutral-800 disabled:opacity-50"
                  >
                    {creating
                      ? 'Saving...'
                      : editingId
                      ? 'Save Changes'
                      : 'Create Founder'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
  );
}
