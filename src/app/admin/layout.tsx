import { getSession } from '@/lib/auth';
import AdminShell from './AdminShell';

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getSession();

  // If unauthenticated (e.g. login screen), display cleanly without the authenticated shell
  if (!session) {
    return (
      <div className="min-h-screen bg-[#f7f7f6] flex items-center justify-center p-4">
        {children}
      </div>
    );
  }

  return (
    <AdminShell session={session}>
      {children}
    </AdminShell>
  );
}
