import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center text-center px-4 py-16 font-bengali-sans">
      <span className="text-sm font-bold uppercase tracking-widest text-[#70007A] mb-2">
        ৪০৪ — ত্রুটি
      </span>
      <h1 className="font-editorial-serif text-3xl sm:text-5xl font-black text-neutral-900 mb-3">
        পাতাটি খুঁজে পাওয়া যায়নি
      </h1>
      <p className="text-sm text-neutral-600 max-w-md mb-6 leading-relaxed">
        আপনি যে সংবাদ বা পাতাটি খুঁজছেন তা মুছে ফেলা হয়েছে অথবা লিংকটি সঠিক নয়।
      </p>
      <Link
        href="/"
        className="inline-flex items-center gap-1.5 bg-[#70007A] hover:bg-[#590061] text-white font-bold px-6 py-2.5 rounded-xs text-xs transition shadow-xs"
      >
        <span>প্রচ্ছদে ফিরে যান</span>
      </Link>
    </div>
  );
}

