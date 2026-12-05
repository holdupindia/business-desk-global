import { notFound } from 'next/navigation';
import prisma from '@/lib/prisma';
import ArticleEditorForm from '@/app/admin/articles/create/ArticleEditorForm';

interface Props {
  params: Promise<{ id: string }>;
}

export default async function EditArticlePage({ params }: Props) {
  const { id } = await params;

  const [article, categories, regions] = await Promise.all([
    prisma.article.findUnique({
      where: { id },
      include: {
        author: true,
        comments: { include: { user: true }, orderBy: { createdAt: 'desc' } },
      },
    }),
    prisma.category.findMany({ orderBy: { name: 'asc' } }),
    prisma.region.findMany({ orderBy: { name: 'asc' } }),
  ]);

  if (!article) {
    notFound();
  }

  return (
    <div className="w-full space-y-6">
      <div className="bg-white p-5 border border-neutral-300 rounded-xs shadow-xs">
        <span className="text-[11px] uppercase font-bold text-[#800974] tracking-wider">
          Edit & Review Story
        </span>
        <h1 className="font-editorial-serif text-2xl sm:text-3xl font-black text-neutral-900 mt-0.5">
          Edit: {article.title}
        </h1>
      </div>

      <ArticleEditorForm
        initialArticle={article}
        categories={categories}
        regions={regions}
      />
    </div>
  );
}
