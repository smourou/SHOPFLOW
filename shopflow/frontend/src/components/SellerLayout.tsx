'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuthStore } from '@/store/authStore';
import { useRouter } from 'next/navigation';
import { LayoutDashboard, Package, ShoppingBag, LogOut, Zap } from 'lucide-react';

const navItems = [
  { href: '/seller/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/seller/products',  label: 'Products',  icon: Package },
  { href: '/seller/orders',    label: 'Orders',    icon: ShoppingBag },
];

export default function SellerLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { user, logout } = useAuthStore();
  const router = useRouter();

  const handleLogout = async () => { await logout(); router.push('/login'); };

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden">
      <aside className="w-60 shrink-0 bg-slate-900 flex flex-col">
        <div className="px-5 py-5 border-b border-white/10">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="w-8 h-8 bg-indigo-500 rounded-lg flex items-center justify-center">
              <Zap size={16} className="text-white" />
            </div>
            <span className="text-white font-bold">ShopFlow</span>
          </Link>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-0.5">
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider px-3 mb-3">Seller</p>
          {navItems.map((item) => {
            const active = pathname === item.href || pathname.startsWith(item.href + '/');
            return (
              <Link key={item.href} href={item.href}
                className={active ? 'sidebar-link-active' : 'sidebar-link'}>
                <item.icon size={17} />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="px-3 py-4 border-t border-white/10">
          <div className="flex items-center gap-3 px-3 py-2.5 rounded-xl">
            <div className="w-8 h-8 rounded-full bg-indigo-500/30 flex items-center justify-center shrink-0">
              <span className="text-xs font-bold text-indigo-300">{user?.firstName?.[0]}</span>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-white truncate">{user?.firstName}</p>
              <p className="text-xs text-slate-400 truncate">Seller</p>
            </div>
            <button onClick={handleLogout} className="text-slate-500 hover:text-red-400 transition-colors">
              <LogOut size={16} />
            </button>
          </div>
        </div>
      </aside>

      <main className="flex-1 overflow-y-auto">
        <div className="p-8 animate-fade-in">{children}</div>
      </main>
    </div>
  );
}
