import Link from 'next/link';
import prisma from '@/lib/prisma';
import { getSession } from '@/lib/auth';
import { ArticleStatus } from '@prisma/client';
import { Plus, Filter, ExternalLink, Edit } from 'lucide-react';
import ArticleDeleteButton from './ArticleDeleteButton';

interface Props {
  searchParams: Promise<{ status?: string; categoryId?: string }>;
}

export default async function ArticlesListPage({ searchParams }: Props) {
  const session = await getSession();
  const { status, categoryId } = await searchParams;

  const whereClause: any = {};
  if (status) whereClause.status = status as ArticleStatus;
  if (categoryId) whereClause.categoryId = categoryId;

  if (session?.role === 'REPORTER') {
    whereClause.authorId = session.userId;
  }

  const articles = await prisma.article.findMany({
    where: whereClause,
    orderBy: { updatedAt: 'desc' },
    include: { category: true, region: true, author: true },
  });

  const statusOptions = [
    { label: 'All Stories', value: 'ALL' },
    { label: 'Drafts', value: 'DRAFT' },
    { label: 'Submitted for Review', value: 'SUBMITTED_FOR_REVIEW' },
    { label: 'In Review', value: 'IN_REVIEW' },
    { label: 'Approved', value: 'APPROVED' },
    { label: 'Live Published', value: 'PUBLISHED' },
  ];

  return (
    <div className="space-y-6">
      {/* Top action row */}
      <div className="bg-white p-6 border border-neutral-200/90 rounded-2xl shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-[11px] uppercase font-bold text-[#70007A] tracking-wider">
            Newsroom Repository
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-neutral-900 mt-0.5 tracking-tight">
            Articles &amp; Publishing Register
          </h1>
          <p className="text-xs text-neutral-500 mt-1">
            Filter, inspect editorial drafts, conduct desk reviews, and manage live published reporting.
          </p>
        </div>

        <Link
          href="/admin/articles/create"
          className="inline-flex items-center justify-center gap-2 bg-[#70007A] hover:bg-[#590061] text-white font-bold text-xs uppercase tracking-wider px-5 py-2.5 rounded-xl transition shadow-xs shrink-0"
        >
          <Plus size={16} />
          <span>New Story</span>
        </Link>
      </div>

      {/* Filter bar */}
      <div className="bg-white p-4 border border-neutral-200/90 rounded-2xl shadow-2xs flex flex-wrap items-center gap-2 text-xs">
        <div className="flex items-center gap-1.5 text-neutral-600 font-bold mr-2 uppercase tracking-wider">
          <Filter size={14} />
          <span>Filter:</span>
        </div>
        {statusOptions.map((opt) => {
          const isActive = (opt.value === 'ALL' && !status) || status === opt.value;
          return (
            <Link
              key={opt.value}
              href={opt.value === 'ALL' ? '/admin/articles' : `/admin/articles?status=${opt.value}`}
              className={`px-3.5 py-1.5 rounded-xl font-bold transition ${
                isActive
                  ? 'bg-[#70007A] text-white shadow-xs'
                  : 'bg-neutral-100 text-neutral-700 hover:bg-neutral-200'
              }`}
            >
              {opt.label}
            </Link>
          );
        })}
      </div>

      {/* Responsive Editorial Table */}
      <div className="bg-white border border-neutral-200/90 rounded-2xl overflow-x-auto shadow-2xs">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="bg-neutral-50 border-b border-neutral-200 text-neutral-700 uppercase tracking-wider font-bold">
              <th className="p-4">Headline</th>
              <th className="p-4">Sector</th>
              <th className="p-4">Author</th>
              <th className="p-4">Status</th>
              <th className="p-4">Flags</th>
              <th className="p-4">Updated</th>
              <th className="p-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-100">
            {articles.length === 0 ? (
              <tr>
                <td colSpan={7} className="p-10 text-center text-neutral-400 font-medium">
                  No articles found matching the selected filter criteria.
                </td>
              </tr>
            ) : (
              articles.map((art) => (
                <tr key={art.id} className="hover:bg-neutral-50/70 transition">
                  <td className="p-4 font-bold text-sm text-neutral-900 max-w-sm">
                    <Link href={`/admin/articles/${art.id}/edit`} className="hover:text-[#70007A] line-clamp-1">
                      {art.title}
                    </Link>
                  </td>
                  <td className="p-4 text-neutral-700 font-bold whitespace-nowrap">
                    {art.category.name}
                  </td>
                  <td className="p-4 text-neutral-600 whitespace-nowrap">
                    {art.author.name}
                  </td>
                  <td className="p-4 whitespace-nowrap">
                    <span
                      className={`inline-block px-2.5 py-0.5 rounded-md font-bold uppercase text-[10px] ${
                        art.status === 'PUBLISHED'
                          ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                          : art.status === 'DRAFT'
                          ? 'bg-neutral-100 text-neutral-600 border border-neutral-300'
                          : 'bg-amber-100 text-amber-800 border border-amber-300'
                      }`}
                    >
                      {art.status.replace(/_/g, ' ')}
                    </span>
                  </td>
                  <td className="p-4 space-x-1 whitespace-nowrap">
                    {art.isBreaking && (
                      <span className="bg-[#70007A] text-white font-black text-[9px] px-1.5 py-0.5 rounded-sm">
                        BREAKING
                      </span>
                    )}
                    {art.isLeadStory && (
                      <span className="bg-neutral-900 text-white font-black text-[9px] px-1.5 py-0.5 rounded-sm">
                        LEAD
                      </span>
                    )}
                  </td>
                  <td className="p-4 text-neutral-500 whitespace-nowrap">
                    {new Date(art.updatedAt).toLocaleDateString('en-US', {
                      month: 'short',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </td>
                  <td className="p-4 text-right whitespace-nowrap space-x-3">
                    <Link
                      href={`/admin/articles/${art.id}/edit`}
                      className="inline-flex items-center gap-1 text-[#70007A] font-bold hover:underline"
                    >
                      <Edit size={13} />
                      <span>Edit</span>
                    </Link>
                    {art.status === 'PUBLISHED' && (
                      <Link
                        href={`/news/${art.slug}`}
                        target="_blank"
                        className="inline-flex items-center gap-1 text-neutral-500 hover:text-neutral-900"
                        title="View Public Story"
                      >
                        <ExternalLink size={13} />
                      </Link>
                    )}
                    <ArticleDeleteButton
                      articleId={art.id}
                      articleTitle={art.title}
                    />
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
