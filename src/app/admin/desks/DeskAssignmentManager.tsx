'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { User, Category, Region, Role } from '@prisma/client';

interface DeskAssignmentItem {
  id: string;
  userId: string;
  categoryId?: string | null;
  regionId?: string | null;
  role: Role;
  canApprove: boolean;
  canPublish: boolean;
  user: User;
  category?: Category | null;
  region?: Region | null;
}

export default function DeskAssignmentManager({
  initialAssignments,
  users,
  categories,
  regions,
}: {
  initialAssignments: DeskAssignmentItem[];
  users: User[];
  categories: Category[];
  regions: Region[];
}) {
  const router = useRouter();
  const [assignments, setAssignments] = useState<DeskAssignmentItem[]>(initialAssignments);
  const [userId, setUserId] = useState(users[0]?.id || '');
  const [categoryId, setCategoryId] = useState('');
  const [regionId, setRegionId] = useState('');
  const [canApprove, setCanApprove] = useState(true);
  const [canPublish, setCanPublish] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  async function handleAssign(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setSuccess('');
    setSaving(true);

    try {
      const res = await fetch('/api/admin/desks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId,
          categoryId: categoryId || null,
          regionId: regionId || null,
          canApprove,
          canPublish,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to update desk assignment');
      }

      setSuccess('Desk assignment granted successfully.');
      router.refresh();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      {error && (
        <div className="bg-purple-50 border-l-4 border-red-800 p-3 text-xs text-purple-950 font-medium">
          {error}
        </div>
      )}
      {success && (
        <div className="bg-emerald-50 border-l-4 border-emerald-600 p-3 text-xs text-emerald-900 font-medium">
          {success}
        </div>
      )}

      {/* Assignment Creator Form */}
      <form onSubmit={handleAssign} className="bg-white p-5 border border-neutral-200 rounded-xs shadow-xs space-y-4">
        <h3 className="font-editorial-serif text-sm font-bold text-neutral-900 uppercase border-b border-neutral-200 pb-2">
          Assign New Bureau Desk & Sector
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-neutral-700 mb-1">
              Select Staff Journalist *
            </label>
            <select
              value={userId}
              onChange={(e) => setUserId(e.target.value)}
              className="w-full border border-neutral-300 px-3 py-2 text-xs rounded-xs bg-white text-neutral-800"
            >
              {users.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.name} ({u.role.replace(/_/g, ' ')})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-neutral-700 mb-1">
              Sector / Category Desk
            </label>
            <select
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              className="w-full border border-neutral-300 px-3 py-2 text-xs rounded-xs bg-white text-neutral-800"
            >
              <option value="">All Categories (General)</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-neutral-700 mb-1">
              Regional Bureau Desk
            </label>
            <select
              value={regionId}
              onChange={(e) => setRegionId(e.target.value)}
              className="w-full border border-neutral-300 px-3 py-2 text-xs rounded-xs bg-white text-neutral-800"
            >
              <option value="">All Regions / Global</option>
              {regions.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Permissions check */}
        <div className="flex items-center gap-6 pt-2">
          <label className="flex items-center gap-2 text-xs text-neutral-800 font-medium cursor-pointer">
            <input
              type="checkbox"
              checked={canApprove}
              onChange={(e) => setCanApprove(e.target.checked)}
              className="rounded-xs text-[#800974] focus:ring-red-800"
            />
            <span>Permission to approve articles</span>
          </label>

          <label className="flex items-center gap-2 text-xs text-neutral-800 font-medium cursor-pointer">
            <input
              type="checkbox"
              checked={canPublish}
              onChange={(e) => setCanPublish(e.target.checked)}
              className="rounded-xs text-[#800974] focus:ring-red-800"
            />
            <span>Permission to publish live</span>
          </label>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="bg-red-800 hover:bg-red-900 text-white font-bold text-xs uppercase tracking-wider px-5 py-2 rounded-xs transition"
        >
          {saving ? 'Saving...' : 'Assign Desk Responsibilities'}
        </button>
      </form>

      {/* Active Assignments List */}
      <div className="bg-white border border-neutral-200 rounded-xs shadow-xs overflow-x-auto">
        <div className="p-4 border-b border-neutral-200">
          <h3 className="font-editorial-serif text-sm font-bold text-neutral-900 uppercase">
            Active Bureau Desk Assignments
          </h3>
        </div>

        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="bg-neutral-50 border-b border-neutral-200 text-neutral-500 uppercase font-bold">
              <th className="p-3">Full Name</th>
              <th className="p-3">Primary Role</th>
              <th className="p-3">Sector Desk</th>
              <th className="p-3">Regional Bureau</th>
              <th className="p-3">Can Approve</th>
              <th className="p-3">Can Publish</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-200">
            {initialAssignments.map((a) => (
              <tr key={a.id} className="hover:bg-neutral-50">
                <td className="p-3 font-bold text-neutral-900">{a.user.name}</td>
                <td className="p-3 text-neutral-600">{a.user.role.replace(/_/g, ' ')}</td>
                <td className="p-3 text-neutral-800 font-medium">{a.category ? a.category.name : 'Global / All'}</td>
                <td className="p-3 text-neutral-800 font-medium">{a.region ? a.region.name : 'All Hubs'}</td>
                <td className="p-3">
                  <span className={`px-2 py-0.5 rounded-xs font-bold text-[10px] ${a.canApprove ? 'bg-emerald-100 text-emerald-800' : 'bg-neutral-100 text-neutral-500'}`}>
                    {a.canApprove ? 'Yes' : 'No'}
                  </span>
                </td>
                <td className="p-3">
                  <span className={`px-2 py-0.5 rounded-xs font-bold text-[10px] ${a.canPublish ? 'bg-emerald-100 text-emerald-800' : 'bg-neutral-100 text-neutral-500'}`}>
                    {a.canPublish ? 'Yes' : 'No'}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

