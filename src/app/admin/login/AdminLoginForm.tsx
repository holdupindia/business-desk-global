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
          Newsroom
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
              className="w-full border border-neutral-300 rounded-xl pl-10 pr-3 py-2.5 text-sm text-neutral-900 focus:outline-none focus:border-[#800974] focus:ring-1 focus:ring-[#800974]"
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
              className="w-full border border-neutral-300 rounded-xl pl-10 pr-10 py-2.5 text-sm text-neutral-900 focus:outline-none focus:border-[#800974] focus:ring-1 focus:ring-[#800974]"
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
          className="w-full bg-[#800974] hover:bg-[#590061] text-white font-bold py-2.5 rounded-xl text-sm transition shadow-sm disabled:opacity-50 mt-2"
        >
          {loading ? 'Authenticating...' : 'Sign In to Newsroom'}
        </button>
      </form>

      <div className="relative my-5">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-neutral-200" />
        </div>
        <div className="relative flex justify-center text-xs uppercase">
          <span className="bg-white px-2.5 text-neutral-400 font-semibold tracking-wider">
            Or
          </span>
        </div>
      </div>

      <button
        type="button"
        onClick={() =>
          setError('Google Sign-In requires Google OAuth credentials in your environment configuration.')
        }
        className="w-full flex items-center justify-center gap-2.5 bg-white hover:bg-neutral-50 text-neutral-800 font-semibold py-2.5 px-4 border border-neutral-300 rounded-xl text-sm transition shadow-2xs cursor-pointer"
      >
        <svg className="w-4 h-4" viewBox="0 0 24 24" aria-hidden="true">
          <path
            fill="#4285F4"
            d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
          />
          <path
            fill="#34A853"
            d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
          />
          <path
            fill="#FBBC05"
            d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
          />
          <path
            fill="#EA4335"
            d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
          />
        </svg>
        <span>Login with Google</span>
      </button>
    </div>
  );
}
