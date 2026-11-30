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
        <div className="max-w-md w-full bg-white border border-neutral-200 p-8 rounded-xl shadow-sm text-center space-y-4">
          <span className="text-xs font-bold uppercase text-[#70007A] tracking-wider">
            System Notice
          </span>
          <h2 className="text-2xl font-anton uppercase tracking-tight text-neutral-900">
            Unexpected Error
          </h2>
          <p className="text-xs text-neutral-600 leading-relaxed">
            An unexpected error occurred while loading this page. Please try refreshing or return to the main edition.
          </p>
          <div className="flex items-center justify-center gap-3 pt-2">
            <button
              onClick={() => reset()}
              className="bg-[#70007A] hover:bg-[#590061] text-white font-bold px-5 py-2.5 rounded-lg text-xs uppercase tracking-wider transition shadow-sm"
            >
              Try Again
            </button>
            <Link
              href="/"
              className="border border-neutral-300 text-neutral-700 hover:bg-neutral-100 font-bold px-5 py-2.5 rounded-lg text-xs uppercase tracking-wider transition"
            >
              Homepage
            </Link>
          </div>
        </div>
      </body>
    </html>
  );
}

