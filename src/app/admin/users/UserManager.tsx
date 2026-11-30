'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Role } from '@prisma/client';

interface UserItem {
  id: string;
  email: string;
  name: string;
  role: Role;
  bio?: string | null;
  isActive: boolean;
  createdAt: string | Date;
}

export default function UserManager({ initialUsers }: { initialUsers: UserItem[] }) {
  const router = useRouter();
  const [users, setUsers] = useState<UserItem[]>(initialUsers);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<Role>('REPORTER');
  const [bio, setBio] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  async function handleCreateUser(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setSuccess('');
    setSaving(true);

    try {
      const res = await fetch('/api/admin/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password, role, bio }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to create user account');
      }

      setSuccess(`${name} staff account created successfully.`);
      setName('');
      setEmail('');
      setPassword('');
      setBio('');
      router.refresh();
    } catch (err: any) {
      setError(err.message || 'Failed to create staff account');
    } finally {
      setSaving(false);
    }
  }

  const roleOptions: Role[] = [
    'SUPER_ADMIN',
    'TEAM',
    'ADMIN',
    'SECTION_EDITOR',
    'PUBLISHING_MANAGER',
    'REPORTER',
  ];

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

      {/* Account creation form */}
      <form onSubmit={handleCreateUser} className="bg-white p-5 border border-neutral-200 rounded-xs shadow-xs space-y-4">
        <h3 className="font-editorial-serif text-sm font-bold text-neutral-900 uppercase border-b border-neutral-200 pb-2">
          Create New Staff Account
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-neutral-700 mb-1">
              Full Name *
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Alexander Vance"
              className="w-full border border-neutral-300 px-3 py-2 text-xs rounded-xs"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-neutral-700 mb-1">
              Work Email *
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@businessdesk.global"
              className="w-full border border-neutral-300 px-3 py-2 text-xs rounded-xs"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-neutral-700 mb-1">
              Temporary Password *
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimum 8 characters"
              className="w-full border border-neutral-300 px-3 py-2 text-xs rounded-xs"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-neutral-700 mb-1">
              Assigned Role *
            </label>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value as Role)}
              className="w-full border border-neutral-300 px-3 py-2 text-xs rounded-xs bg-white text-neutral-800"
            >
              {roleOptions.map((r) => (
                <option key={r} value={r}>
                  {r.replace(/_/g, ' ')}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-neutral-700 mb-1">
            Author Biography / Credentials
          </label>
          <input
            type="text"
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            placeholder="Senior Financial Markets & Enterprise Tech Reporter..."
            className="w-full border border-neutral-300 px-3 py-1.5 text-xs rounded-xs"
          />
        </div>

        <button
          type="submit"
          disabled={saving}
          className="bg-red-800 hover:bg-red-900 text-white font-bold text-xs uppercase tracking-wider px-5 py-2 rounded-xs transition"
        >
          {saving ? 'Creating...' : 'Create Account'}
        </button>
      </form>

      {/* Staff directory */}
      <div className="bg-white border border-neutral-200 rounded-xs shadow-xs overflow-x-auto">
        <div className="p-4 border-b border-neutral-200">
          <h3 className="font-editorial-serif text-sm font-bold text-neutral-900 uppercase">
            Active Staff Directory ({users.length})
          </h3>
        </div>

        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="bg-neutral-50 border-b border-neutral-200 text-neutral-500 uppercase font-bold">
              <th className="p-3">Full Name</th>
              <th className="p-3">Email</th>
              <th className="p-3">Role & Responsibilities</th>
              <th className="p-3">Status</th>
              <th className="p-3">Joined Date</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-200">
            {initialUsers.map((u) => (
              <tr key={u.id} className="hover:bg-neutral-50">
                <td className="p-3 font-bold text-neutral-900">{u.name}</td>
                <td className="p-3 text-neutral-600">{u.email}</td>
                <td className="p-3">
                  <span className="bg-neutral-100 text-neutral-800 font-bold px-2 py-0.5 rounded-xs text-[10px]">
                    {u.role.replace(/_/g, ' ')}
                  </span>
                </td>
                <td className="p-3">
                  <span className="text-emerald-700 font-bold text-[10px] bg-emerald-50 px-2 py-0.5 rounded-xs">
                    Active
                  </span>
                </td>
                <td className="p-3 text-neutral-400">
                  {new Date(u.createdAt).toLocaleDateString('bn-IN')}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

