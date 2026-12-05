import prisma from '@/lib/prisma';
import { getSession } from '@/lib/auth';
import { redirect } from 'next/navigation';
import UserManager from './UserManager';

export default async function UsersAdminPage() {
  const session = await getSession();
  if (!session || !['SUPER_ADMIN', 'TEAM'].includes(session.role)) {
    redirect('/admin');
  }

  const users = await prisma.user.findMany({
    select: {
      id: true,
      email: true,
      name: true,
      role: true,
      bio: true,
      isActive: true,
      createdAt: true,
    },
    orderBy: { createdAt: 'desc' },
  });

  return (
    <div className="space-y-6">
      <div className="border-b border-neutral-300 pb-3">
        <span className="text-xs uppercase font-bold text-[#800974] tracking-wider">
          Security & Staff Directory
        </span>
        <h1 className="font-editorial-serif text-2xl sm:text-3xl font-black text-neutral-900">
          Staff Directory & Access Control
        </h1>
        <p className="text-xs text-neutral-500 mt-1">
          Onboard journalists, assign editorial and publishing privileges, and manage newsroom access.
        </p>
      </div>

      <UserManager initialUsers={users} />
    </div>
  );
}

