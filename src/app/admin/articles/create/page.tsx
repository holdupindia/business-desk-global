import prisma from '@/lib/prisma';
import ArticleEditorForm from './ArticleEditorForm';

export default async function CreateArticlePage() {
  const [categories, regions] = await Promise.all([
    prisma.category.findMany({ orderBy: { name: 'asc' } }),
    prisma.region.findMany({ orderBy: { name: 'asc' } }),
  ]);

  return (
    <div className="w-full space-y-6">
      <div className="bg-white p-6 border border-neutral-200/90 rounded-2xl shadow-2xs">
        <span className="text-[11px] uppercase font-bold text-[#800974] tracking-wider">
          Story Composition &amp; Copy-Editing
        </span>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-neutral-900 mt-0.5 tracking-tight">
          Write New Story
        </h1>
        <p className="text-xs text-neutral-500 mt-1">
          Compose headline, subtitle, formatted article body, and attach high-res cover imagery for publishing review.
        </p>
      </div>

      <ArticleEditorForm categories={categories} regions={regions} />
    </div>
  );
}
