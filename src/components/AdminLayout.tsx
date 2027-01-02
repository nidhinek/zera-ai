import React from 'react';
import { Link, useLocation } from '@tanstack/react-router';
import {
  Image as ImageIcon,
  LayoutDashboard,
  LogOut,
  Megaphone,
  Package,
  Plus,
  PlusCircle,
  ShoppingBag,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { ToastHost } from './ui/ToastHost';
import { AdminAuthGate } from './AdminAuthGate';

interface NavItem {
  label: string;
  shortLabel: string;
  to:
    | '/admin'
    | '/admin/add-product'
    | '/admin/products'
    | '/admin/orders'
    | '/admin/banners'
    | '/admin/marketing';
  icon: React.ComponentType<{ className?: string }>;
}

const NAV_ITEMS: NavItem[] = [
  { label: 'Overview', shortLabel: 'Home', to: '/admin', icon: LayoutDashboard },
  { label: 'Add Product', shortLabel: 'Add', to: '/admin/add-product', icon: PlusCircle },
  { label: 'Inventory', shortLabel: 'Stock', to: '/admin/products', icon: Package },
  { label: 'Orders', shortLabel: 'Orders', to: '/admin/orders', icon: ShoppingBag },
  { label: 'Look & Banners', shortLabel: 'Banners', to: '/admin/banners', icon: ImageIcon },
  { label: 'Marketing', shortLabel: 'Promo', to: '/admin/marketing', icon: Megaphone },
];

const PAGE_TITLES: Record<string, string> = {
  '/admin': 'Overview',
  '/admin/add-product': 'Quick Add Product',
  '/admin/products': 'Products & Inventory',
  '/admin/orders': 'Orders',
  '/admin/banners': 'Banners, Ads & Theme',
  '/admin/marketing': 'Marketing & Broadcasts',
};

export function AdminLayout({ children }: { children: React.ReactNode }) {
  const location = useLocation();
  const pathname = location.pathname.replace(/\/+$/, '') || '/admin';
  const pageTitle = PAGE_TITLES[pathname] ?? 'Overview';
  const { orders, authUser, signOut } = useStore();
  const pendingOrdersCount = orders.filter((o) => o.status === 'Pending').length;

  return (
    <AdminAuthGate>
      <div className="min-h-screen bg-canvas text-ink flex flex-col lg:flex-row">
      {/* Desktop Left Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 lg:left-0 bg-white border-r border-hairline z-30">
        <div className="h-[68px] px-6 flex items-center border-b border-hairline">
          <Link
            to="/admin"
            className="font-display text-2xl font-semibold tracking-tight text-brand whitespace-nowrap shrink-0"
          >
            Zera Collections
          </Link>
        </div>

        <nav className="flex-1 px-3 py-5 flex flex-col gap-1" aria-label="Admin navigation">
          {NAV_ITEMS.map((item) => {
            const isActive = pathname === item.to;
            const Icon = item.icon;
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`flex items-center justify-between gap-3 min-h-[46px] px-3.5 rounded-xl text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                  isActive
                    ? 'bg-brand text-canvas'
                    : 'text-ink-muted hover:bg-canvas-muted hover:text-ink'
                }`}
              >
                <span className="flex items-center gap-3 min-w-0">
                  <Icon
                    className={`w-[18px] h-[18px] shrink-0 ${
                      isActive ? 'text-accent' : 'text-ink-muted'
                    }`}
                  />
                  <span className="truncate">{item.label}</span>
                </span>
                {item.to === '/admin/orders' && pendingOrdersCount > 0 && (
                  <span
                    className={`text-xs font-mono tabular-nums ${
                      isActive ? 'text-accent' : 'text-accent-deep'
                    }`}
                  >
                    {pendingOrdersCount}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-hairline flex flex-col gap-2">
          <Link
            to="/admin/add-product"
            className="w-full min-h-[46px] px-4 rounded-xl bg-brand hover:bg-brand-hover text-canvas text-sm font-semibold flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
          >
            <Plus className="w-4 h-4 text-accent" />
            <span>Add New Piece</span>
          </Link>
          <Link
            to="/"
            className="w-full min-h-[40px] px-4 rounded-xl border border-hairline bg-canvas hover:bg-canvas-muted text-ink text-xs font-semibold flex items-center justify-center transition-colors whitespace-nowrap"
          >
            View Customer Storefront
          </Link>
          {authUser && (
            <button
              type="button"
              onClick={signOut}
              className="w-full min-h-[40px] px-4 rounded-xl text-xs font-semibold text-ink-muted hover:text-[#991B1B] hover:bg-canvas flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          )}
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
        {/* Top Bar (Mobile: 52px compact sticky; Desktop: 68px single-row header) */}
        <header className="sticky top-0 z-20 h-[52px] lg:h-[68px] px-4 lg:px-8 flex items-center justify-between gap-4 bg-canvas/92 backdrop-blur-md border-b border-hairline">
          <div className="flex items-center gap-3 min-w-0">
            <Link
              to="/admin"
              className="lg:hidden font-display text-xl font-semibold text-brand whitespace-nowrap shrink-0"
            >
              Zera Collections
            </Link>
            <span className="lg:hidden text-accent shrink-0" aria-hidden="true">
              /
            </span>
            <h1 className="text-sm lg:font-display lg:text-3xl font-semibold text-ink truncate">
              {pageTitle}
            </h1>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {authUser && (
              <button
                type="button"
                onClick={signOut}
                aria-label="Sign out"
                className="lg:hidden min-h-[40px] min-w-[40px] rounded-xl border border-hairline bg-white flex items-center justify-center text-ink-muted hover:text-[#991B1B] cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
              </button>
            )}
            {pathname !== '/admin/add-product' && (
              <Link
                to="/admin/add-product"
                className="min-h-[40px] lg:min-h-[44px] px-3.5 lg:px-4 rounded-xl bg-brand hover:bg-brand-hover text-canvas text-xs lg:text-sm font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
              >
                <Plus className="w-4 h-4 text-accent" />
                <span className="hidden sm:inline">Add Product</span>
                <span className="sm:hidden">Add</span>
              </Link>
            )}
          </div>
        </header>

        {/* Scrollable Workspace */}
        <main className="flex-1 w-full max-w-7xl mx-auto px-4 lg:px-8 pt-5 pb-24 lg:pb-12">
          {children}
        </main>
      </div>

      {/* Mobile Fixed Bottom Navigation (64px + safe area) */}
      <nav
        className="lg:hidden fixed bottom-0 left-0 right-0 z-30 bg-white/95 backdrop-blur-md border-t border-hairline pb-safe"
        aria-label="Mobile navigation"
      >
        <div className="grid grid-cols-6 h-16 items-stretch">
          {NAV_ITEMS.map((item) => {
            const isActive = pathname === item.to;
            const Icon = item.icon;
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`relative flex flex-col items-center justify-center gap-1 min-h-[44px] px-0.5 transition-colors whitespace-nowrap ${
                  isActive ? 'text-brand' : 'text-ink-muted'
                }`}
              >
                {isActive && (
                  <span
                    className="absolute top-0 left-2 right-2 h-[2px] bg-accent"
                    aria-hidden="true"
                  />
                )}
                <Icon
                  className={`w-[18px] h-[18px] shrink-0 ${
                    isActive ? 'stroke-[2.25] text-brand' : 'stroke-[1.75]'
                  }`}
                />
                <span className="text-[10px] font-medium leading-none truncate max-w-full">
                  {item.shortLabel}
                </span>
                {item.to === '/admin/orders' && pendingOrdersCount > 0 && (
                  <span className="absolute top-2 right-[18%] min-w-[15px] h-[15px] px-1 rounded-full bg-brand text-canvas text-[9px] font-mono tabular-nums flex items-center justify-center">
                    {pendingOrdersCount}
                  </span>
                )}
              </Link>
            );
          })}
        </div>
      </nav>

      <ToastHost />
      </div>
    </AdminAuthGate>
  );
}
