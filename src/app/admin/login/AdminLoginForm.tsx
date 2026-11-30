'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Lock, Mail, Eye, EyeOff } from 'lucide-react';

export default function AdminLoginForm() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Authentication failed. Please check your credentials.');
      }

      window.location.href = '/admin';
    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError('An unexpected error occurred. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="w-full max-w-md bg-white border border-neutral-200/90 rounded-2xl p-8 shadow-sm">
      <div className="text-center mb-6 pb-4 border-b border-neutral-100">
        <h2 className="text-2xl font-extrabold text-neutral-900 tracking-tight">
          Newsroom Editorial Portal
        </h2>
        <p className="text-xs text-neutral-500 mt-1.5 font-medium">
          Authorized Staff, Journalists &amp; Desk Editors
        </p>
      </div>

      {error && (
        <div className="mb-4 bg-purple-50 border-l-4 border-red-600 p-3 text-xs text-purple-950 font-semibold rounded-r-md">
          {error}
        </div>
      )}

      <form onSubmit={handleLogin} className="space-y-4">
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-neutral-700 mb-1.5">
            Staff Email Address
          </label>
          <div className="relative">
            <Mail size={16} className="text-neutral-400 absolute left-3.5 top-3" />
            <input
              type="email"
              required
              placeholder="editor@businessdesk.global"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full border border-neutral-300 rounded-xl pl-10 pr-3 py-2.5 text-sm text-neutral-900 focus:outline-none focus:border-[#70007A] focus:ring-1 focus:ring-[#70007A]"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-neutral-700 mb-1.5">
            Password
          </label>
          <div className="relative">
            <Lock size={16} className="text-neutral-400 absolute left-3.5 top-3" />
            <input
              type={showPassword ? 'text' : 'password'}
              required
              placeholder="••••••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full border border-neutral-300 rounded-xl pl-10 pr-10 py-2.5 text-sm text-neutral-900 focus:outline-none focus:border-[#70007A] focus:ring-1 focus:ring-[#70007A]"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3.5 top-3 text-neutral-400 hover:text-neutral-700 focus:outline-none"
              title={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-[#70007A] hover:bg-[#590061] text-white font-bold py-2.5 rounded-xl text-sm transition shadow-sm disabled:opacity-50 mt-2"
        >
          {loading ? 'Authenticating...' : 'Sign In to Newsroom'}
        </button>
      </form>
    </div>
  );
}
