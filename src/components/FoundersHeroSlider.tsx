'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

export type HeroSlide = {
  slug: string;
  quoteLead: string;
  quoteHighlight: string;
  name: string;
  role: string;
  image: string;
};

export default function FoundersHeroSlider({
  slides = [],
}: {
  slides?: HeroSlide[];
}) {
  const [active, setActive] = useState(0);

  useEffect(() => {
    if (slides.length <= 1) return;
    const timer = setInterval(() => {
      setActive((prev) => (prev + 1) % slides.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [slides.length]);

  if (slides.length === 0) {
    return (
      <section className="relative bg-[#0D0D0D] text-[#F5F4F0] border-b border-[#B08D57]/25 overflow-hidden">
        <div className="relative mx-auto max-w-6xl px-4 sm:px-6 py-12 sm:py-24 md:py-32">
          <div className="max-w-2xl space-y-5">
            <h1 className="font-[family-name:var(--font-display-serif)] text-2xl sm:text-5xl lg:text-[54px] leading-[1.15] tracking-tight">
              <span className="text-[#B08D57] mr-1">“</span>Every breakthrough
              has a long chapter{' '}
              <span className="text-[#B08D57]">no one talks about.</span>”
            </h1>
            <div className="pt-2">
              <Link
                href="/founders/archive"
                className="inline-block border border-[#B08D57] px-5 py-2.5 sm:px-6 sm:py-3 text-[11px] sm:text-xs uppercase tracking-[0.18em] text-[#F5F4F0] hover:bg-[#B08D57] hover:text-[#0D0D0D] transition-colors"
              >
                Explore The Club
              </Link>
            </div>
          </div>
        </div>
      </section>
    );
  }

  const current = slides[active % slides.length];

  return (
    <section className="relative bg-[#0D0D0D] text-[#F5F4F0] border-b border-[#B08D57]/25 overflow-hidden">
      {/* Blended portrait background */}
      <div
        aria-hidden="true"
        className="absolute inset-y-0 right-0 md:right-[max(0px,calc(50%-36rem))] w-full md:w-[46%] pointer-events-none flex justify-end"
      >
        <img
          src={current.image}
          alt=""
          style={{
            WebkitMaskImage:
              'radial-gradient(ellipse 65% 65% at 52% 48%, black 35%, transparent 92%)',
            maskImage:
              'radial-gradient(ellipse 65% 65% at 52% 48%, black 35%, transparent 92%)',
          }}
          className="h-full w-auto max-w-none object-contain object-right-top md:object-right-bottom -translate-y-3 translate-x-4 md:translate-y-0 md:translate-x-0 grayscale contrast-125 brightness-110 opacity-90 md:opacity-100 transition-opacity duration-700"
        />
      </div>

      <div className="relative mx-auto max-w-6xl px-4 sm:px-6 py-10 sm:py-24 md:py-32">
        <div className="max-w-[55%] sm:max-w-2xl space-y-4 sm:space-y-6">
          <div className="grid">
            {slides.map((slide, idx) => (
              <div
                key={slide.slug}
                aria-hidden={active % slides.length !== idx}
                className={`col-start-1 row-start-1 space-y-4 sm:space-y-6 transition-opacity duration-700 ease-in-out ${
                  active % slides.length === idx
                    ? 'opacity-100'
                    : 'opacity-0 pointer-events-none'
                }`}
              >
                <h1 className="font-[family-name:var(--font-display-serif)] text-base sm:text-5xl lg:text-[54px] leading-[1.25] sm:leading-[1.12] tracking-tight">
                  <span className="text-[#B08D57] mr-1">“</span>
                  {slide.quoteLead}
                  {slide.quoteHighlight && (
                    <>
                      {' '}
                      <span className="text-[#B08D57]">
                        {slide.quoteHighlight}
                      </span>
                    </>
                  )}
                  ”
                </h1>
                <div className="pt-1 sm:pt-2 space-y-0.5 sm:space-y-1.5">
                  <p className="text-[11px] sm:text-sm uppercase tracking-[0.2em] text-[#F5F4F0]">
                    {slide.name}
                  </p>
                  <p className="text-[10px] sm:text-[11px] uppercase tracking-[0.18em] text-[#6E6E6E]">
                    {slide.role}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <div className="pt-1 sm:pt-2 flex flex-wrap items-center gap-3">
            <Link
              href={`/founders/archive/${current.slug}`}
              className="inline-block border border-[#B08D57] bg-[#B08D57] px-5 py-2.5 sm:px-6 sm:py-3 text-[11px] sm:text-xs uppercase tracking-[0.18em] text-[#0D0D0D] hover:bg-transparent hover:text-[#F5F4F0] transition-colors"
            >
              View Profile
            </Link>
            <Link
              href="/founders/archive"
              className="inline-block border border-[#B08D57]/60 px-5 py-2.5 sm:px-6 sm:py-3 text-[11px] sm:text-xs uppercase tracking-[0.18em] text-[#F5F4F0] hover:border-[#B08D57] transition-colors"
            >
              Explore The Club
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
