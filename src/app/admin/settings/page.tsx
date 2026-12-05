import { redirect } from 'next/navigation';
import prisma from '@/lib/prisma';
import { getSession } from '@/lib/auth';
import SettingsForm from './SettingsForm';

export default async function SettingsPage() {
  const session = await getSession();
  if (!session || !['SUPER_ADMIN', 'TEAM'].includes(session.role)) {
    redirect('/admin');
  }

  const settingsList = await prisma.siteSetting.findMany();
  const settings: Record<string, string> = {};
  settingsList.forEach((s) => {
    settings[s.key] = s.value;
  });

  return (
    <div className="w-full space-y-6">
      <div className="bg-white p-5 border border-neutral-300 rounded-xs shadow-xs">
        <span className="text-[11px] uppercase font-bold text-[#800974] tracking-wider">
          Portal Configuration
        </span>
        <h1 className="font-editorial-serif text-2xl sm:text-3xl font-black text-neutral-900 mt-0.5">
          Publication & Portal Settings
        </h1>
        <p className="text-xs text-neutral-600 mt-1">
          Manage publication name, editorial tagline, default edition, contact credentials and site settings.
        </p>
      </div>

      <SettingsForm initialSettings={settings} />
    </div>
  );
}

