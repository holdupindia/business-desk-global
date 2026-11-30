import Header from '@/components/Header';
import Footer from '@/components/Footer';
import MobileBottomNav from '@/components/MobileBottomNav';
import { getNavData } from '@/lib/nav-data';

export const revalidate = 60;

export default async function PortalLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { categories, regions } = await getNavData();

  return (
    <div className="min-h-screen flex flex-col bg-white text-neutral-900 font-sans pb-16 md:pb-0 overflow-x-clip">
      <Header categories={categories} regions={regions} />
      <main className="flex-1 max-w-[1240px] w-full min-w-0 mx-auto px-4 sm:px-6 pt-[116px] sm:pt-[136px] pb-6">
        {children}
      </main>
      <Footer />
      <MobileBottomNav />
    </div>
  );
}
