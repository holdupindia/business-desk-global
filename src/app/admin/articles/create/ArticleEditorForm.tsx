'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Category, Region, ArticleStatus } from '@prisma/client';
import {
  Save,
  Send,
  CheckCircle,
  Globe,
  AlertTriangle,
  Folder,
  MessageSquare,
  FileText,
  Clock,
  Sparkles,
  Trash2,
} from 'lucide-react';
import CoverImageUploader from './CoverImageUploader';
import RichTextEditor from './RichTextEditor';

interface ArticleData {
  id?: string;
  title: string;
  subtitle?: string | null;
  summary: string;
  contentHtml: string;
  categoryId: string;
  regionId?: string | null;
  featuredImage?: string | null;
  imageCaption?: string | null;
  imageCredit?: string | null;
  tags?: string | null;
  isBreaking?: boolean;
  isLeadStory?: boolean;
  isFeatured?: boolean;
  status: ArticleStatus;
  comments?: Array<{ id: string; content: string; createdAt: string | Date; user: { name: string } }>;
}

export default function ArticleEditorForm({
  initialArticle,
  categories,
  regions,
}: {
  initialArticle?: ArticleData;
  categories: Category[];
  regions: Region[];
}) {
  const router = useRouter();
  const [formData, setFormData] = useState({
    title: initialArticle?.title || '',
    subtitle: initialArticle?.subtitle || '',
    summary: initialArticle?.summary || '',
    contentHtml: initialArticle?.contentHtml || '<p></p>',
    categoryId: initialArticle?.categoryId || (categories[0]?.id || ''),
    regionId: initialArticle?.regionId || '',
    featuredImage: initialArticle?.featuredImage || '',
    imageCaption: initialArticle?.imageCaption || '',
    imageCredit: initialArticle?.imageCredit || '',
    tags: initialArticle?.tags || '',
    isBreaking: initialArticle?.isBreaking || false,
    isLeadStory: initialArticle?.isLeadStory || false,
    isFeatured: initialArticle?.isFeatured || false,
    status: initialArticle?.status || 'DRAFT',
    editorialComment: '',
  });

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Character and word counts
  const wordCount = formData.contentHtml.replace(/<[^>]*>/g, ' ').trim().split(/\s+/).filter(Boolean).length;
  const readingTimeMinutes = Math.max(1, Math.ceil(wordCount / 180));

  async function handleDeleteArticle() {
    if (!initialArticle?.id) return;
    const confirmed = window.confirm(`Are you sure you want to delete "${formData.title || 'this story'}"?`);
    if (!confirmed) return;

    setSaving(true);
    try {
      const res = await fetch(`/api/admin/articles/${initialArticle.id}`, {
        method: 'DELETE',
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to delete story');
      }
      router.push('/admin/articles');
    } catch (err: any) {
      setError(err.message);
      setSaving(false);
    }
  }

  async function handleSubmit(targetStatus?: ArticleStatus) {
    setError('');
    setSuccess('');

    if (!formData.title.trim()) {
      setError('Please enter a story headline.');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    if (!formData.summary.trim()) {
      setError('Please enter an editorial summary.');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    if (!formData.categoryId) {
      setError('Please select a category/sector.');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    setSaving(true);

    const payload = {
      ...formData,
      status: targetStatus || formData.status,
    };

    try {
      const url = initialArticle?.id
        ? `/api/admin/articles/${initialArticle.id}`
        : '/api/admin/articles';
      const method = initialArticle?.id ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to save draft');
      }

      setSuccess('Story updated and saved successfully!');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      router.refresh();
      if (!initialArticle?.id) {
        router.push(`/admin/articles/${data.article.id}/edit`);
      }
    } catch (err: any) {
      setError(err.message);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      {error && (
        <div className="bg-purple-50 border-l-4 border-[#800974] p-4 text-xs text-purple-950 font-bold flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 text-[#800974] shrink-0" />
          <span>{error}</span>
        </div>
      )}
      {success && (
        <div className="bg-emerald-50 border-l-4 border-emerald-600 p-4 text-xs text-emerald-900 font-bold flex items-center gap-2">
          <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{success}</span>
        </div>
      )}

      {/* Editor Grid - Expanded writing column */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* Left Column: Full Editorial Writing Workspace */}
        <div className="xl:col-span-9 space-y-6">
          {/* Mobile-Only Cover Image Uploader (Positioned above headline on small screens) */}
          <div className="block xl:hidden bg-white p-4 sm:p-5 border border-neutral-300 rounded-xs shadow-xs space-y-3">
            <div className="border-b-2 border-neutral-800 pb-2 flex items-center justify-between">
              <h3 className="font-sans font-bold text-sm font-bold text-neutral-900 uppercase">
                Cover Image
              </h3>
              <Sparkles size={14} className="text-[#800974]" />
            </div>

            <CoverImageUploader
              currentImageUrl={formData.featuredImage}
              onImageUploaded={(url) => setFormData({ ...formData, featuredImage: url })}
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-neutral-600 mb-1">
                  Image Caption
                </label>
                <input
                  type="text"
                  value={formData.imageCaption || ''}
                  onChange={(e) => setFormData({ ...formData, imageCaption: e.target.value })}
                  placeholder="Describe photo context..."
                  className="w-full border border-neutral-300 rounded-xs px-2.5 py-1.5 text-xs focus:outline-none focus:border-[#800974]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-neutral-600 mb-1">
                  Photo Credit / Agency
                </label>
                <input
                  type="text"
                  value={formData.imageCredit || ''}
                  onChange={(e) => setFormData({ ...formData, imageCredit: e.target.value })}
                  placeholder="e.g. Reuters / Financial Times / Staff"
                  className="w-full border border-neutral-300 rounded-xs px-2.5 py-1.5 text-xs focus:outline-none focus:border-[#800974]"
                />
              </div>
            </div>
          </div>

          <div className="bg-white p-5 sm:p-6 border border-neutral-300 rounded-xs shadow-xs space-y-5">
            {/* Headline */}
            <div>
              <div className="flex justify-between items-center mb-1.5">
                <label className="text-xs font-bold uppercase tracking-wider text-neutral-800">
                  Primary Headline *
                </label>
                <span className="text-[11px] text-neutral-400">
                  {formData.title.length} characters
                </span>
              </div>
              <input
                type="text"
                required
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                placeholder="Enter an impactful business headline..."
                className="w-full border border-neutral-300 rounded-xs px-3.5 py-2.5 text-lg font-sans font-bold font-bold text-neutral-900 focus:outline-none focus:border-[#800974]"
              />
            </div>

            {/* Subheadline */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-neutral-800 mb-1.5">
                Subheadline / Standfirst
              </label>
              <input
                type="text"
                value={formData.subtitle || ''}
                onChange={(e) => setFormData({ ...formData, subtitle: e.target.value })}
                placeholder="Context or secondary summary..."
                className="w-full border border-neutral-300 rounded-xs px-3 py-2 text-sm text-neutral-800 focus:outline-none focus:border-[#800974]"
              />
            </div>

            {/* Executive Summary */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-neutral-800 mb-1.5">
                Executive Summary *
              </label>
              <textarea
                rows={3}
                required
                value={formData.summary}
                onChange={(e) => setFormData({ ...formData, summary: e.target.value })}
                placeholder="Core thesis of the reporting..."
                className="w-full border border-neutral-300 rounded-xs px-3 py-2 text-sm text-neutral-800 focus:outline-none focus:border-[#800974]"
              />
            </div>

            {/* Full Rich Text Editor with Complete Formatting Suite */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-xs font-bold uppercase tracking-wider text-neutral-800 flex items-center gap-1.5">
                  <FileText size={14} className="text-[#800974]" />
                  <span>Article Body</span>
                </label>
                <div className="flex items-center gap-3 text-[11px] text-neutral-500 font-medium">
                  <span>Word count: <strong>{wordCount}</strong></span>
                  <span>•</span>
                  <span className="flex items-center gap-1">
                    <Clock size={11} />
                    <span>Estimated read: ~{readingTimeMinutes} min</span>
                  </span>
                </div>
              </div>

              <RichTextEditor
                content={formData.contentHtml}
                onChange={(html) => setFormData({ ...formData, contentHtml: html })}
              />
            </div>

            {/* Tags / Keywords */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-neutral-800 mb-1.5">
                Tags & Keywords (comma separated)
              </label>
              <input
                type="text"
                value={formData.tags || ''}
                onChange={(e) => setFormData({ ...formData, tags: e.target.value })}
                placeholder="Markets, AI, Fed, Inflation, Technology"
                className="w-full border border-neutral-300 rounded-xs px-3 py-2 text-xs text-neutral-800 focus:outline-none focus:border-[#800974]"
              />
            </div>
          </div>

          {/* Editorial Notes & Revision Feedback */}
          <div className="bg-white p-5 border border-neutral-300 rounded-xs shadow-xs space-y-3">
            <div className="flex items-center gap-2 text-sm font-bold text-neutral-900 border-b border-neutral-200 pb-2">
              <MessageSquare size={16} className="text-[#800974]" />
              <span className="font-sans font-bold">Internal Copy-Edit Notes & Revision History</span>
            </div>

            {initialArticle?.comments && initialArticle.comments.length > 0 && (
              <div className="space-y-2 mb-3">
                {initialArticle.comments.map((c) => (
                  <div key={c.id} className="p-3 bg-neutral-50 border border-neutral-200 rounded-xs text-xs">
                    <div className="flex justify-between font-bold text-neutral-800 mb-1">
                      <span>{c.user.name}</span>
                      <span className="text-[10px] text-neutral-400 font-normal">
                        {new Date(c.createdAt).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                    <p className="text-neutral-700">{c.content}</p>
                  </div>
                ))}
              </div>
            )}

            <textarea
              rows={2}
              value={formData.editorialComment}
              onChange={(e) => setFormData({ ...formData, editorialComment: e.target.value })}
              placeholder="Write internal copy-editing feedback or revision requests..."
              className="w-full border border-neutral-300 rounded-xs p-2.5 text-xs text-neutral-800 focus:outline-none focus:border-[#800974]"
            />
          </div>
        </div>

        {/* Right Column: Desktop Cover Image Uploader, Desk Taxonomy, and Publishing State Machine */}
        <div className="xl:col-span-3 space-y-6">
          {/* Cover Image Upload (Desktop view only, since mobile renders it at the top) */}
          <div className="hidden xl:block bg-white p-5 border border-neutral-300 rounded-xs shadow-xs space-y-3">
            <div className="border-b-2 border-neutral-800 pb-2 flex items-center justify-between">
              <h3 className="font-sans font-bold text-sm font-bold text-neutral-900 uppercase">
                Cover Image
              </h3>
              <Sparkles size={14} className="text-[#800974]" />
            </div>

            <CoverImageUploader
              currentImageUrl={formData.featuredImage}
              onImageUploaded={(url) => setFormData({ ...formData, featuredImage: url })}
            />

            <div className="space-y-2 pt-2">
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-neutral-600 mb-1">
                  Image Caption
                </label>
                <input
                  type="text"
                  value={formData.imageCaption || ''}
                  onChange={(e) => setFormData({ ...formData, imageCaption: e.target.value })}
                  placeholder="Describe photo context..."
                  className="w-full border border-neutral-300 rounded-xs px-2.5 py-1.5 text-xs focus:outline-none focus:border-[#800974]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-neutral-600 mb-1">
                  Photo Credit / Agency
                </label>
                <input
                  type="text"
                  value={formData.imageCredit || ''}
                  onChange={(e) => setFormData({ ...formData, imageCredit: e.target.value })}
                  placeholder="e.g. Reuters / Financial Times / Staff"
                  className="w-full border border-neutral-300 rounded-xs px-2.5 py-1.5 text-xs focus:outline-none focus:border-[#800974]"
                />
              </div>
            </div>
          </div>

          {/* Publishing State Machine */}
          <div className="bg-white p-5 border border-neutral-300 rounded-xs shadow-xs space-y-3">
            <h3 className="font-sans font-bold text-sm font-bold text-neutral-900 uppercase pb-2 border-b-2 border-[#800974]">
              Publishing Status Controls
            </h3>

            <div>
              <span className="text-[11px] text-neutral-500 font-bold block mb-1">Current Status:</span>
              <span className="px-3 py-1 rounded-xs text-xs font-bold uppercase bg-neutral-100 text-neutral-800 border border-neutral-300 inline-block">
                {formData.status.replace(/_/g, ' ')}
              </span>
            </div>

            <div className="space-y-2 pt-2 border-t border-neutral-100">
              {error && (
                <div className="p-2.5 bg-purple-50 text-purple-950 border border-purple-200 text-xs font-bold rounded-xs">
                  {error}
                </div>
              )}
              {success && (
                <div className="p-2.5 bg-emerald-50 text-emerald-900 border border-emerald-200 text-xs font-bold rounded-xs">
                  {success}
                </div>
              )}

              <button
                type="button"
                disabled={saving}
                onClick={() => handleSubmit('DRAFT')}
                className="w-full flex items-center justify-center gap-1.5 bg-neutral-100 hover:bg-neutral-200 text-neutral-800 border border-neutral-300 font-bold py-2 px-3 rounded-xs text-xs uppercase tracking-wider transition disabled:opacity-50"
              >
                <Save size={14} />
                <span>{saving ? 'Saving Draft...' : 'Save as Draft'}</span>
              </button>

              <button
                type="button"
                disabled={saving}
                onClick={() => handleSubmit('SUBMITTED_FOR_REVIEW')}
                className="w-full flex items-center justify-center gap-1.5 bg-amber-600 hover:bg-amber-700 text-white font-bold py-2 px-3 rounded-xs text-xs uppercase tracking-wider transition shadow-xs disabled:opacity-50"
              >
                <Send size={14} />
                <span>{saving ? 'Submitting...' : 'Submit for Review'}</span>
              </button>

              <button
                type="button"
                disabled={saving}
                onClick={() => handleSubmit('APPROVED')}
                className="w-full flex items-center justify-center gap-1.5 bg-blue-700 hover:bg-blue-800 text-white font-bold py-2 px-3 rounded-xs text-xs uppercase tracking-wider transition shadow-xs disabled:opacity-50"
              >
                <CheckCircle size={14} />
                <span>{saving ? 'Approving...' : 'Approve Story (Editor Clearance)'}</span>
              </button>

              <button
                type="button"
                disabled={saving}
                onClick={() => handleSubmit('PUBLISHED')}
                className="w-full flex items-center justify-center gap-1.5 bg-[#800974] hover:bg-[#590061] text-white font-bold py-2.5 px-3 rounded-xs text-xs uppercase tracking-wider transition shadow-xs disabled:opacity-50"
              >
                <Globe size={14} />
                <span>{saving ? 'Publishing...' : 'Publish Live to Portal'}</span>
              </button>

              {initialArticle?.id && (
                <button
                  type="button"
                  disabled={saving}
                  onClick={handleDeleteArticle}
                  className="w-full flex items-center justify-center gap-1.5 bg-purple-50 hover:bg-purple-100 text-red-700 border border-purple-200 font-bold py-2 px-3 rounded-xs text-xs uppercase tracking-wider transition mt-2"
                >
                  <Trash2 size={14} />
                  <span>Story Delete (Delete)</span>
                </button>
              )}
            </div>
          </div>

          {/* Desk Taxonomy */}
          <div className="bg-white p-5 border border-neutral-300 rounded-xs shadow-xs space-y-4">
            <h3 className="font-sans font-bold text-sm font-bold text-neutral-900 uppercase pb-2 border-b-2 border-neutral-800 flex items-center gap-1.5">
              <Folder size={14} className="text-[#800974]" />
              <span>Desk Category & Beat</span>
            </h3>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-neutral-700 mb-1">
                Category / Sector *
              </label>
              <select
                value={formData.categoryId}
                onChange={(e) => setFormData({ ...formData, categoryId: e.target.value })}
                className="w-full border border-neutral-300 rounded-xs px-3 py-2 text-xs bg-white text-neutral-800 focus:outline-none focus:border-[#800974]"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-neutral-700 mb-1">
                Regional Edition (Optional)
              </label>
              <select
                value={formData.regionId || ''}
                onChange={(e) => setFormData({ ...formData, regionId: e.target.value || '' })}
                className="w-full border border-neutral-300 rounded-xs px-3 py-2 text-xs bg-white text-neutral-800 focus:outline-none focus:border-[#800974]"
              >
                <option value="">Global Edition (All Regions)</option>
                {regions.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Homepage Flags */}
          <div className="bg-white p-5 border border-neutral-300 rounded-xs shadow-xs space-y-2.5">
            <h3 className="font-sans font-bold text-sm font-bold text-neutral-900 uppercase pb-2 border-b-2 border-neutral-800">
              Homepage Flags
            </h3>

            <label className="flex items-center gap-2 text-xs font-bold text-neutral-800 cursor-pointer">
              <input
                type="checkbox"
                checked={formData.isLeadStory}
                onChange={(e) => setFormData({ ...formData, isLeadStory: e.target.checked })}
                className="rounded-xs text-[#800974] focus:ring-[#800974]"
              />
              <span>Pin as Homepage Lead Story</span>
            </label>

            <label className="flex items-center gap-2 text-xs font-bold text-neutral-800 cursor-pointer">
              <input
                type="checkbox"
                checked={formData.isBreaking}
                onChange={(e) => setFormData({ ...formData, isBreaking: e.target.checked })}
                className="rounded-xs text-[#800974] focus:ring-[#800974]"
              />
              <span className="text-[#800974]">Breaking News Live Ticker Alert</span>
            </label>
          </div>
        </div>
      </div>
    </div>
  );
}
