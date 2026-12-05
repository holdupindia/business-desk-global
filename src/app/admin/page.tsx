import Link from 'next/link';
import { redirect } from 'next/navigation';
import prisma from '@/lib/prisma';
import { getSession } from '@/lib/auth';
import {
  FileText,
  Clock,
  CheckCircle,
  AlertCircle,
  Flame,
  Plus,
  ArrowRight,
  TrendingUp,
} from 'lucide-react';
import AIExtendedAction from '@/components/AIExtendedAction';

export default async function AdminDashboardOverview() {
  const session = await getSession();

  if (!session) {
    redirect('/admin/login');
  }

  // Run all dashboard metric queries and queues concurrently in one roundtrip
  const [
    totalArticles,
    publishedArticles,
    inReviewArticles,
    draftArticles,
    breakingArticles,
    pendingQueue,
    recentPublished,
  ] = await Promise.all([
    prisma.article.count(),
    prisma.article.count({ where: { status: 'PUBLISHED' } }),
    prisma.article.count({
      where: { status: { in: ['SUBMITTED_FOR_REVIEW', 'IN_REVIEW'] } },
    }),
    prisma.article.count({ where: { status: 'DRAFT' } }),
    prisma.article.count({
      where: { isBreaking: true, status: 'PUBLISHED' },
    }),
    prisma.article.findMany({
      where: {
        status: { in: ['SUBMITTED_FOR_REVIEW', 'IN_REVIEW', 'REVISION_REQUESTED'] },
      },
      take: 6,
      orderBy: { updatedAt: 'desc' },
      include: { author: true, category: true, region: true },
    }),
    prisma.article.findMany({
      where: { status: 'PUBLISHED' },
      take: 6,
      orderBy: { publishedAt: 'desc' },
      include: { author: true, category: true },
    }),
  ]);

  return (
    <div className="space-y-6">
      {/* Top Editorial Banner */}
      <div className="bg-white p-6 border border-neutral-200/90 rounded-2xl shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-[11px] uppercase font-bold tracking-wider text-[#800974]">
            Newsroom Control Center
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-neutral-900 mt-0.5 tracking-tight">
            Editorial Dashboard &amp; Publishing Metrics
          </h1>
          <p className="text-xs text-neutral-500 mt-1">
            Story creation, copy-editing review queue, bureau desks, and real-time live publishing controls.
          </p>
        </div>

        <Link
          href="/admin/articles/create"
          className="inline-flex items-center justify-center gap-2 bg-[#800974] hover:bg-[#590061] text-white font-bold text-xs uppercase tracking-wider px-5 py-2.5 rounded-xl transition shadow-xs shrink-0"
        >
          <Plus size={16} />
          <span>Write Story</span>
        </Link>
      </div>

      {/* Autonomous AI Editorial Agent Action Banner */}
      <AIExtendedAction />

      {/* Editorial Statistic Counter Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        {/* Total */}
        <div className="bg-white p-4 border border-neutral-200/90 rounded-2xl shadow-2xs">
          <div className="flex items-center justify-between text-neutral-500 mb-1">
            <span className="text-[11px] font-bold uppercase tracking-wider text-neutral-600">Total Stories</span>
            <FileText size={16} />
          </div>
          <p className="text-3xl font-extrabold text-neutral-900">{totalArticles}</p>
          <span className="text-[10px] text-neutral-400 font-semibold">Across all desks</span>
        </div>

        {/* Live Published */}
        <div className="bg-white p-4 border border-neutral-200/90 rounded-2xl shadow-2xs border-l-4 border-l-emerald-600">
          <div className="flex items-center justify-between text-emerald-700 mb-1">
            <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-800">Live Published</span>
            <CheckCircle size={16} />
          </div>
          <p className="text-3xl font-extrabold text-emerald-700">{publishedArticles}</p>
          <span className="text-[10px] text-emerald-600 font-semibold">Publicly visible</span>
        </div>

        {/* In Review */}
        <div className="bg-white p-4 border border-neutral-200/90 rounded-2xl shadow-2xs border-l-4 border-l-amber-600">
          <div className="flex items-center justify-between text-amber-700 mb-1">
            <span className="text-[11px] font-bold uppercase tracking-wider text-amber-800">Review Queue</span>
            <Clock size={16} />
          </div>
          <p className="text-3xl font-extrabold text-amber-700">{inReviewArticles}</p>
          <span className="text-[10px] text-amber-600 font-semibold">Pending editor approval</span>
        </div>

        {/* Drafts */}
        <div className="bg-white p-4 border border-neutral-200/90 rounded-2xl shadow-2xs">
          <div className="flex items-center justify-between text-neutral-500 mb-1">
            <span className="text-[11px] font-bold uppercase tracking-wider text-neutral-600">Drafts</span>
            <AlertCircle size={16} />
          </div>
          <p className="text-3xl font-extrabold text-neutral-700">{draftArticles}</p>
          <span className="text-[10px] text-neutral-400 font-semibold">Work in progress</span>
        </div>

        {/* Breaking */}
        <div className="bg-white p-4 border border-neutral-200/90 rounded-2xl shadow-2xs border-l-4 border-l-[#800974]">
          <div className="flex items-center justify-between text-[#800974] mb-1">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#800974]">Breaking Alerts</span>
            <Flame size={16} />
          </div>
          <p className="text-3xl font-extrabold text-[#800974]">{breakingArticles}</p>
          <span className="text-[10px] text-purple-700 font-semibold">Active in ticker</span>
        </div>
      </div>

      {/* Review Queue & Latest Stories Columns */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Editorial Review Queue */}
        <div className="lg:col-span-7 bg-white border border-neutral-200/90 rounded-2xl shadow-2xs p-6">
          <div className="flex items-center justify-between pb-3 border-b border-neutral-200 mb-4">
            <div>
              <h3 className="text-base font-extrabold text-neutral-900">
                Editorial Review &amp; Copy-Edit Queue
              </h3>
              <p className="text-xs text-neutral-500">Stories submitted for desk verification and publishing clearance</p>
            </div>
            <Link
              href="/admin/articles?status=SUBMITTED_FOR_REVIEW"
              className="text-xs text-[#800974] font-bold hover:underline flex items-center gap-1"
            >
              <span>View All ({inReviewArticles})</span>
              <ArrowRight size={12} />
            </Link>
          </div>

          {pendingQueue.length === 0 ? (
            <p className="text-xs text-neutral-400 py-10 text-center font-medium">
              Review queue is clear. No pending articles waiting for editor approval.
            </p>
          ) : (
            <div className="divide-y divide-neutral-100">
              {pendingQueue.map((item) => (
                <div key={item.id} className="py-3.5 flex items-start justify-between gap-4 group">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-md bg-amber-100 text-amber-900">
                        {item.status.replace(/_/g, ' ')}
                      </span>
                      <span className="text-xs text-neutral-600 font-semibold">
                        {item.category.name}
                      </span>
                      {item.region && (
                        <span className="text-xs text-neutral-400">({item.region.name})</span>
                      )}
                    </div>
                    <Link
                      href={`/admin/articles/${item.id}/edit`}
                      className="font-bold text-sm sm:text-base text-neutral-900 group-hover:text-[#800974] line-clamp-1 block leading-snug"
                    >
                      {item.title}
                    </Link>
                    <div className="flex items-center gap-2 text-xs text-neutral-500 mt-1">
                      <span className="font-semibold text-neutral-700">Author: {item.author.name}</span>
                      <span>•</span>
                      <span>
                        {new Date(item.updatedAt).toLocaleTimeString('en-US', {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </span>
                    </div>
                  </div>

                  <Link
                    href={`/admin/articles/${item.id}/edit`}
                    className="shrink-0 bg-neutral-100 hover:bg-[#800974] hover:text-white text-neutral-800 font-bold px-3 py-1.5 text-xs rounded-lg transition"
                  >
                    Review
                  </Link>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recently Published Activity */}
        <div className="lg:col-span-5 bg-white border border-neutral-200/90 rounded-2xl shadow-2xs p-6">
          <div className="flex items-center justify-between pb-3 border-b border-neutral-200 mb-4">
            <div>
              <h3 className="text-base font-extrabold text-neutral-900">
                Recent Live Coverage
              </h3>
              <p className="text-xs text-neutral-500">Live stories currently indexed on the portal</p>
            </div>
            <TrendingUp size={16} className="text-[#800974]" />
          </div>

          <div className="divide-y divide-neutral-100">
            {recentPublished.map((item) => (
              <div key={item.id} className="py-2.5 group">
                <span className="text-[10px] font-bold text-[#800974] uppercase block">
                  {item.category.name}
                </span>
                <Link
                  href={`/news/${item.slug}`}
                  target="_blank"
                  className="font-bold text-sm text-neutral-900 group-hover:text-[#800974] line-clamp-1 block"
                >
                  {item.title}
                </Link>
                <div className="text-[11px] text-neutral-400 mt-1 flex justify-between">
                  <span>Author: {item.author.name}</span>
                  <span>
                    {item.publishedAt
                      ? new Date(item.publishedAt).toLocaleTimeString('en-US', {
                          hour: '2-digit',
                          minute: '2-digit',
                        })
                      : ''}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
