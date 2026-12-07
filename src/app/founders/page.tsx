import Link from 'next/link';
import FoundersHeroSlider from '@/components/FoundersHeroSlider';
import FromTheClubCarousel from '@/components/FromTheClubCarousel';
import PhilosophySlider from '@/components/PhilosophySlider';

export default function FoundersHomePage() {
  return (
    <div>
      {/* 02 / Lead Story — Minimal Quote & Portrait */}
      <FoundersHeroSlider />

      {/* 03 / Purpose Statement */}
      <section className="bg-[#EDE8DD] text-[#0D0D0D] border-b border-[#B08D57]/25">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 py-10 sm:py-20">
          <PhilosophySlider />
        </div>
      </section>

      {/* 04 / Latest Conversations & 05 / Explore the Archive */}
      <section className="bg-[#0D0D0D] text-[#F5F4F0] border-b border-[#B08D57]/25">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 py-10 sm:py-16 md:py-20">
          <div className="flex items-baseline justify-between border-b border-[#F5F4F0]/15 pb-3 sm:pb-4 mb-6 sm:mb-10">
            <h2 className="font-[family-name:var(--font-display-serif)] text-2xl md:text-3xl">
              From the Club
            </h2>
            <Link
              href="/founders/archive"
              className="text-xs uppercase tracking-[0.16em] text-[#B08D57] hover:text-[#F5F4F0] transition-colors"
            >
              View All Records
            </Link>
          </div>

          <FromTheClubCarousel />
        </div>
      </section>

      {/* 07 / Invitation */}
      <section className="bg-[#F5F4F0] text-[#0D0D0D]">
        <div className="mx-auto max-w-6xl px-6 py-16 md:py-20 flex flex-col md:flex-row md:items-center md:justify-between gap-8">
          <div className="max-w-xl space-y-3">
            <p className="text-xs uppercase tracking-[0.2em] text-[#B08D57]">
              The Invitation
            </p>
            <h2 className="font-[family-name:var(--font-display-serif)] text-2xl md:text-3xl">
              Invited for the story, never because they paid.
            </h2>
            <p className="text-sm text-[#6E6E6E] leading-relaxed">
              Recommend a founder whose journey merits permanent documentation,
              or learn about our independent editorial process.
            </p>
          </div>
          <div>
            <Link
              href="/founders/invitation"
              className="inline-block bg-[#0D0D0D] text-[#F5F4F0] px-7 py-3.5 text-xs uppercase tracking-[0.18em] hover:bg-[#B08D57] hover:text-[#0D0D0D] transition-colors"
            >
              Read The Invitation
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
