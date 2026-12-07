import { redirect } from 'next/navigation';
import { getSession } from '@/lib/auth';
import FoundersAdminClient from './FoundersAdminClient';

export const dynamic = 'force-dynamic';

export default async function AdminFoundersPage() {
  const session = await getSession();
  if (!session) {
    redirect('/admin/login');
  }

  return <FoundersAdminClient />;
}
