import type { Metadata } from 'next';
import Link from 'next/link';
import FoundersHeader from '@/components/FoundersHeader';
import FoundersMobileBottomNav from '@/components/FoundersMobileBottomNav';

export const metadata: Metadata = {
  title: {
    default: 'THE FOUNDERS | A Permanent Archive of Entrepreneurial Journeys',
    template: '%s | THE FOUNDERS',
  },
  description:
    'Stories of the founders shaping the future of business. Presented by Hold Up.',
};

export default function FoundersLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen overflow-x-clip bg-[#0D0D0D] text-[#0D0D0D] font-sans antialiased selection:bg-[#B08D57]/20 selection:text-[#0D0D0D]">
      <FoundersHeader />

      {/* Main Content */}
      <main>{children}</main>

      <FoundersMobileBottomNav />

      {/* Footer */}
      <footer className="bg-[#0D0D0D] text-[#F5F4F0] border-t border-[#B08D57]/30">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 pt-10 pb-24 md:py-14">
          <div className="flex flex-col gap-8 md:flex-row md:items-start md:justify-between">
            <div className="max-w-md">
              <p className="font-[family-name:var(--font-display-serif)] text-xl tracking-tight text-[#F5F4F0]">
                THE <span className="text-[#B08D57]">FOUNDERS</span>
              </p>
              <p className="mt-2 text-sm text-[#6E6E6E] leading-relaxed">
                Stories of the founders shaping the future of business. A
                permanent archive of entrepreneurial journeys.
              </p>
              <p className="mt-3 text-[10px] uppercase tracking-[0.2em] text-[#F5F4F0]">
                Presented by Hold Up
              </p>
            </div>

            <div className="grid grid-cols-2 gap-x-6 gap-y-3 md:flex md:flex-wrap md:gap-x-8 text-xs uppercase tracking-[0.14em] text-[#F5F4F0]/75">
              <Link href="/founders/about" className="hover:text-[#B08D57] py-1 md:py-0">
                About
              </Link>
              <Link
                href="/founders/editorial-policy"
                className="hover:text-[#B08D57] py-1 md:py-0"
              >
                Editorial Policy
              </Link>
              <Link href="/founders/contact" className="hover:text-[#B08D57] py-1 md:py-0">
                Contact
              </Link>
              <Link href="/" className="text-[#B08D57] hover:underline py-1 md:py-0">
                The Business Desk
              </Link>
            </div>
          </div>

          <div className="mt-8 md:mt-10 pt-6 border-t border-[#F5F4F0]/10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-xs text-[#6E6E6E]">
            <span>© {new Date().getFullYear()} THE FOUNDERS. All rights reserved.</span>
            <span>Every Founder Matters.</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
