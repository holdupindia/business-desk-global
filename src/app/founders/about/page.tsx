export default function AboutPage() {
  return (
    <div className="bg-[#F5F4F0] text-[#0D0D0D] min-h-[70vh]">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 py-12 sm:py-16 space-y-12">
        <div className="border-b border-[#0D0D0D]/15 pb-8">
          <p className="text-xs uppercase tracking-[0.2em] text-[#B08D57]">
            About
          </p>
          <h1 className="mt-3 font-[family-name:var(--font-display-serif)] text-3xl sm:text-5xl tracking-tight">
            Why THE FOUNDERS exists
          </h1>
        </div>

        <div className="space-y-8 font-[family-name:var(--font-serif)] text-lg leading-relaxed text-[#0D0D0D]/85">
          <p>
            Every business begins with a decision. Behind every company are
            moments of uncertainty, sacrifice, conviction, failure, adaptation,
            and persistence. Those experiences contain lessons that rarely
            survive in the public record.
          </p>
          <blockquote className="border-l-2 border-[#B08D57] pl-6 font-[family-name:var(--font-display-serif)] text-2xl text-[#0D0D0D]">
            “We don’t celebrate success. We document the journey that created
            it.”
          </blockquote>
          <p>
            <strong>THE FOUNDERS, Presented by Hold Up</strong> is an
            independent documentary editorial platform and permanent founder
            archive. Hold Up is the presenting organisation and production
            partner; THE FOUNDERS is the editorial platform.
          </p>
          <div className="border-t border-[#0D0D0D]/15 pt-8 grid gap-8 sm:grid-cols-2 font-sans text-sm text-[#6E6E6E]">
            <div className="space-y-2">
              <h2 className="text-xs uppercase tracking-[0.18em] text-[#B08D57]">
                Editorial Independence
              </h2>
              <p className="leading-relaxed">
                A founder is invited because the journey merits documentation,
                never because they paid. Commercial relationships do not
                determine editorial selection, questions, or conclusions.
              </p>
            </div>
            <div className="space-y-2">
              <h2 className="text-xs uppercase tracking-[0.18em] text-[#B08D57]">
                Guiding Principle
              </h2>
              <p className="leading-relaxed">
                Every Founder Matters. We write and speak so that a first-time
                entrepreneur can understand the story, while an experienced
                founder still finds depth and nuance.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
