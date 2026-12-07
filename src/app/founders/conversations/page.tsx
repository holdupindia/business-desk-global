import Link from 'next/link';

export default function ConversationsPage() {
  return (
    <div className="bg-[#F5F4F0] text-[#0D0D0D] min-h-[70vh]">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 py-12 sm:py-16">
        <div className="border-b border-[#0D0D0D]/15 pb-8">
          <p className="text-xs uppercase tracking-[0.2em] text-[#B08D57]">
            Founder Conversations
          </p>
          <h1 className="mt-3 font-[family-name:var(--font-display-serif)] text-3xl sm:text-5xl tracking-tight">
            Founder Conversations
          </h1>
          <p className="mt-3 font-[family-name:var(--font-serif)] text-base sm:text-lg text-[#6E6E6E] max-w-2xl">
            Long-form documentary conversations exploring origin, difficult
            choices, turning points, and leadership.
          </p>
        </div>

        <div className="divide-y divide-[#0D0D0D]/15">
          <article className="py-10 grid gap-6 md:grid-cols-12 items-center">
            <div className="md:col-span-4 aspect-video bg-[#0D0D0D] text-[#F5F4F0] p-5 flex flex-col justify-between">
              <span className="text-[11px] uppercase tracking-[0.18em] text-[#B08D57]">
                Episode 001
              </span>
              <span className="text-xs text-[#6E6E6E]">
                Video &amp; Transcript
              </span>
            </div>
            <div className="md:col-span-8 space-y-3">
              <p className="text-xs uppercase tracking-[0.16em] text-[#6E6E6E]">
                Kumaresh Singha · Hold Up
              </p>
              <h2 className="font-[family-name:var(--font-display-serif)] text-2xl sm:text-3xl">
                Every breakthrough has a long chapter no one talks about
              </h2>
              <p className="text-sm text-[#0D0D0D]/80 leading-relaxed max-w-2xl">
                A conversation on why entrepreneurial journeys deserve permanent,
                unhurried documentation beyond news cycles.
              </p>
              <Link
                href="/founders/archive"
                className="inline-block pt-2 text-xs uppercase tracking-[0.16em] text-[#B08D57] hover:underline"
              >
                View Archive Profile →
              </Link>
            </div>
          </article>
        </div>
      </div>
    </div>
  );
}
