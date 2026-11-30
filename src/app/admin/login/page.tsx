import { redirect } from 'next/navigation';
import { getSession } from '@/lib/auth';
import AdminLoginForm from './AdminLoginForm';

export default async function AdminLoginPage() {
  const session = await getSession();

  // If already logged in, redirect directly to dashboard
  if (session) {
    redirect('/admin');
  }

  return <AdminLoginForm />;
}
