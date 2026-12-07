import Link from 'next/link';

export default function InvitationPage() {
  return (
    <div className="bg-[#F5F4F0] text-[#0D0D0D] min-h-[70vh]">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 py-12 sm:py-16 space-y-12">
        <div className="border-b border-[#0D0D0D]/15 pb-8">
          <p className="text-xs uppercase tracking-[0.2em] text-[#B08D57]">
            The Invitation
          </p>
          <h1 className="mt-3 font-[family-name:var(--font-display-serif)] text-3xl sm:text-5xl tracking-tight">
            Documented for the journey, earned by conviction.
          </h1>
        </div>

        <div className="space-y-8 text-base leading-relaxed text-[#0D0D0D]/85">
          <p className="font-[family-name:var(--font-serif)] text-lg">
            THE FOUNDERS documents entrepreneurs whose journeys reveal
            something meaningful about building a business, making difficult
            decisions, leading people, and creating lasting value.
          </p>
          <p className="font-[family-name:var(--font-serif)] text-lg text-[#6E6E6E]">
            If you are a founder building with conviction, or navigating the
            realities behind a growing venture, you can apply directly to be
            considered for our permanent editorial archive.
          </p>

          <div className="pt-4">
            <Link
              href="/founders/contact"
              className="inline-block bg-[#0D0D0D] text-[#F5F4F0] px-7 py-3.5 text-xs uppercase tracking-[0.18em] hover:bg-[#B08D57] hover:text-[#0D0D0D] transition-colors"
            >
              Apply to Be Featured
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
