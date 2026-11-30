import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center text-center px-4 py-16 font-sans">
      <span className="text-xs sm:text-sm font-bold uppercase tracking-widest text-[#70007A] mb-2">
        404 — Page Not Found
      </span>
      <h1 className="font-anton text-3xl sm:text-5xl uppercase tracking-tight text-neutral-900 mb-3">
        Page Not Found
      </h1>
      <p className="text-sm text-neutral-600 max-w-md mb-6 leading-relaxed">
        The story or resource you are looking for may have been moved, updated, or does not exist.
      </p>
      <Link
        href="/"
        className="inline-flex items-center gap-2 bg-[#70007A] hover:bg-[#590061] text-white font-bold px-6 py-2.5 rounded-lg text-xs uppercase tracking-wider transition shadow-sm"
      >
        <span>Return to Homepage</span>
      </Link>
    </div>
  );
}

