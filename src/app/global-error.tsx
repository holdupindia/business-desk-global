'use client';

import { useEffect } from 'react';
import Link from 'next/link';

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('Unhandled app error:', error);
  }, [error]);

  return (
    <html>
      <body className="min-h-screen bg-[#fcfcfc] text-[#1c1917] flex items-center justify-center p-4 font-sans">
        <div className="max-w-md w-full bg-white border border-neutral-300 p-8 rounded-xs shadow-sm text-center space-y-4">
          <span className="text-xs font-bold uppercase text-[#70007A] tracking-wider">
            সিস্টেম ত্রুটি
          </span>
          <h2 className="text-2xl font-bold text-neutral-900">
            সাময়িক ত্রুটি ঘটেছে
          </h2>
          <p className="text-xs text-neutral-600 leading-relaxed">
            সার্ভারে অনাকাঙ্ক্ষিত কোনো সমস্যা দেখা দিয়েছে। দয়া করে আবার চেষ্টা করুন।
          </p>
          <div className="flex items-center justify-center gap-3 pt-2">
            <button
              onClick={() => reset()}
              className="bg-[#70007A] hover:bg-[#590061] text-white font-bold px-5 py-2 rounded-xs text-xs transition"
            >
              পুনরায় চেষ্টা করুন
            </button>
            <Link
              href="/"
              className="border border-neutral-300 text-neutral-700 hover:bg-neutral-100 font-bold px-5 py-2 rounded-xs text-xs transition"
            >
              প্রচ্ছদ
            </Link>
          </div>
        </div>
      </body>
    </html>
  );
}

