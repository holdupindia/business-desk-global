'use client';

import { useEffect, useState } from 'react';

const PHILOSOPHIES = [
  '“We don’t celebrate success. We document the journey that created it.”',
  '“Every setback is a chapter worth studying, not hiding.”',
  '“Honest records outlast loud headlines.”',
];

export default function PhilosophySlider() {
  const [active, setActive] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setActive((prev) => (prev + 1) % PHILOSOPHIES.length);
    }, 4500);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="border-l-2 border-[#B08D57] pl-4 sm:pl-8 space-y-2.5 sm:space-y-3">
      <p className="text-[11px] uppercase tracking-[0.22em] text-[#B08D57]">
        Our Philosophy
      </p>
      <div className="grid">
        {PHILOSOPHIES.map((quote, idx) => (
          <blockquote
            key={idx}
            aria-hidden={active !== idx}
            className={`col-start-1 row-start-1 font-[family-name:var(--font-display-serif)] text-lg sm:text-4xl leading-snug tracking-tight transition-opacity duration-700 ease-in-out ${
              active === idx ? 'opacity-100' : 'opacity-0 pointer-events-none'
            }`}
          >
            {quote}
          </blockquote>
        ))}
      </div>
    </div>
  );
}
