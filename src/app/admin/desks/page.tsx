import prisma from '@/lib/prisma';
import DeskAssignmentManager from './DeskAssignmentManager';

export default async function DesksPage() {
  const users = await prisma.user.findMany({
    where: { isActive: true },
    orderBy: { name: 'asc' },
  });

  const categories = await prisma.category.findMany({ orderBy: { name: 'asc' } });
  const regions = await prisma.region.findMany({ orderBy: { name: 'asc' } });

  const assignments = await prisma.deskAssignment.findMany({
    include: { user: true, category: true, region: true },
    orderBy: { createdAt: 'desc' },
  });

  return (
    <div className="space-y-6">
      <div className="bg-white p-5 border border-neutral-300 rounded-xs shadow-xs">
        <span className="text-[11px] uppercase font-bold text-[#70007A] tracking-wider">
          Editorial Administration & Desk Allocation
        </span>
        <h1 className="font-editorial-serif text-2xl sm:text-3xl font-black text-neutral-900 mt-0.5">
          Bureau Desk Assignments & Permissions
        </h1>
        <p className="text-xs text-neutral-600 mt-1">
          Delegate coverage beats and regional bureau assignments to editors and reporters.
        </p>
      </div>

      <DeskAssignmentManager
        initialAssignments={assignments}
        users={users}
        categories={categories}
        regions={regions}
      />
    </div>
  );
}
