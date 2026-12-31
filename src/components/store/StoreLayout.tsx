import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from '@tanstack/react-router';
import { MapPin, Menu, MessageCircle, Search, ShoppingBag, X } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { Category } from '../../types/boutique';
import { buildWhatsAppHref } from '../../utils/format';
import { CartDrawer } from './CartDrawer';
import { CheckoutModal } from './CheckoutModal';
import { ToastHost } from '../ui/ToastHost';

export type NavCollection = 'All' | Category | 'New Arrivals';

interface StoreLayoutProps {
  children: React.ReactNode;
  activeCategory?: NavCollection;
  searchQuery?: string;
  onSearchChange?: (query: string) => void;
  onSelectCategory?: (category: NavCollection) => void;
}

const NAV_LINKS: { label: string; value: NavCollection }[] = [
  { label: 'Tops', value: 'Tops' },
  { label: 'Sarees', value: 'Sarees' },
  { label: 'Maxis', value: 'Maxis' },
  { label: 'New Arrivals', value: 'New Arrivals' },
];

export function StoreLayout({
  children,
  activeCategory,
  searchQuery = '',
  onSearchChange,
  onSelectCategory,
}: StoreLayoutProps) {
  const { cartCount, setCartOpen } = useStore();
  const navigate = useNavigate();
  const location = useLocation();
  const [bannerVisible, setBannerVisible] = useState(true);
  const [searchOpen, setSearchOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [localSearch, setLocalSearch] = useState(searchQuery);

  const isHome = location.pathname === '/' || location.pathname === '';

  const handleCategoryClick = (value: NavCollection) => {
    setMenuOpen(false);
    if (isHome && onSelectCategory) {
      onSelectCategory(value);
      const grid = document.getElementById('collection-grid');
      if (grid) grid.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else {
      navigate({ to: '/', search: { category: value === 'All' ? undefined : value } });
    }
  };

  const handleSearchInput = (value: string) => {
    setLocalSearch(value);
    if (onSearchChange) {
      onSearchChange(value);
    }
  };

  const handleSearchSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!isHome) {
      navigate({ to: '/', search: { q: localSearch.trim() || undefined } });
    } else {
      const grid = document.getElementById('collection-grid');
      if (grid) grid.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    setSearchOpen(false);
  };

  return (
    <div className="min-h-screen bg-canvas text-ink flex flex-col">
      {/* Slim Dismissible Announcement Strip */}
      {bannerVisible && (
        <div className="bg-brand text-canvas h-9 px-4 flex items-center justify-center relative text-xs">
          <p className="truncate pr-7">
            Meppayur, Kerala · Free shipping over ₹2,999 · Order directly on WhatsApp
          </p>
          <button
            type="button"
            onClick={() => setBannerVisible(false)}
            aria-label="Dismiss announcement"
            className="absolute right-2 min-h-[32px] min-w-[32px] flex items-center justify-center text-canvas/75 hover:text-white cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Main Sticky Header */}
      <header className="sticky top-0 z-30 bg-canvas/94 backdrop-blur-md border-b border-hairline">
        <div className="max-w-7xl mx-auto h-[60px] lg:h-[68px] px-4 lg:px-8 flex items-center justify-between gap-4 lg:gap-8">
          {/* Left: Mobile menu + Brand wordmark */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setMenuOpen((v) => !v)}
              aria-label="Open menu"
              className="lg:hidden min-h-[44px] min-w-[44px] -ml-2 flex items-center justify-center rounded-xl text-ink hover:bg-canvas-muted cursor-pointer"
            >
              {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
            <Link
              to="/"
              onClick={() => onSelectCategory?.('All')}
              className="font-display text-2xl lg:text-[28px] font-semibold tracking-tight text-brand whitespace-nowrap shrink-0"
            >
              Zera Collections
            </Link>
          </div>

          {/* Center: Clean single-line category links */}
          <nav
            className="hidden lg:flex items-center gap-7 text-sm font-medium text-ink-muted"
            aria-label="Store categories"
          >
            {NAV_LINKS.map((link) => {
              const active = activeCategory === link.value;
              return (
                <button
                  key={link.value}
                  type="button"
                  onClick={() => handleCategoryClick(link.value)}
                  className={`py-1.5 whitespace-nowrap shrink-0 border-b transition-colors cursor-pointer ${
                    active
                      ? 'text-brand border-accent font-semibold'
                      : 'border-transparent hover:text-brand hover:border-brand/35'
                  }`}
                >
                  {link.label}
                </button>
              );
            })}
          </nav>

          {/* Right: Search + Cart */}
          <div className="flex items-center gap-1.5 lg:gap-3 shrink-0">
            <form
              onSubmit={handleSearchSubmit}
              className="hidden md:flex items-center relative"
            >
              <Search
                className="w-4 h-4 text-ink-muted absolute left-3 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={onSearchChange ? searchQuery : localSearch}
                onChange={(e) => handleSearchInput(e.target.value)}
                placeholder="Search sarees, maxis..."
                aria-label="Search boutique catalog"
                className="w-44 lg:w-56 h-10 pl-9 pr-3 rounded-xl border border-hairline bg-white text-sm text-ink placeholder:text-[#8A918C] focus-visible:outline-2 focus-visible:outline-brand"
              />
            </form>

            <button
              type="button"
              onClick={() => setSearchOpen((v) => !v)}
              aria-label="Toggle search"
              className="md:hidden min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-ink hover:bg-canvas-muted cursor-pointer"
            >
              <Search className="w-5 h-5" />
            </button>

            <button
              type="button"
              onClick={() => setCartOpen(true)}
              aria-label={`Open shopping bag with ${cartCount} items`}
              className="relative min-h-[44px] min-w-[44px] px-2.5 lg:px-3.5 rounded-xl bg-brand hover:bg-brand-hover text-canvas inline-flex items-center justify-center gap-2 transition-colors cursor-pointer shrink-0"
            >
              <ShoppingBag className="w-[18px] h-[18px] text-accent" />
              <span className="hidden sm:inline text-xs font-semibold whitespace-nowrap">
                Bag
              </span>
              {cartCount > 0 && (
                <span className="font-mono tabular-nums text-xs font-semibold text-canvas sm:text-accent min-w-[16px] text-center">
                  {cartCount}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Mobile Expandable Search */}
        {searchOpen && (
          <form
            onSubmit={handleSearchSubmit}
            className="md:hidden px-4 pb-3 bg-canvas"
          >
            <div className="relative">
              <Search
                className="w-4 h-4 text-ink-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                autoFocus
                value={onSearchChange ? searchQuery : localSearch}
                onChange={(e) => handleSearchInput(e.target.value)}
                placeholder="Search tops, sarees, maxis..."
                className="w-full min-h-[46px] pl-10 pr-4 rounded-xl border border-hairline bg-white text-base text-ink placeholder:text-[#8A918C] focus-visible:outline-2 focus-visible:outline-brand"
              />
            </div>
          </form>
        )}

        {/* Mobile Slide-down Category Menu */}
        {menuOpen && (
          <div className="lg:hidden border-t border-hairline bg-white px-4 py-3 flex flex-col gap-1 shadow-md">
            <button
              type="button"
              onClick={() => handleCategoryClick('All')}
              className="min-h-[46px] px-3 rounded-xl text-left text-sm font-semibold text-ink hover:bg-canvas cursor-pointer"
            >
              Shop All
            </button>
            {NAV_LINKS.map((link) => (
              <button
                key={link.value}
                type="button"
                onClick={() => handleCategoryClick(link.value)}
                className="min-h-[46px] px-3 rounded-xl text-left text-sm font-semibold text-ink hover:bg-canvas cursor-pointer"
              >
                {link.label}
              </button>
            ))}
            <div className="pt-2 mt-1 border-t border-hairline">
              <Link
                to="/admin"
                onClick={() => setMenuOpen(false)}
                className="min-h-[44px] px-3 rounded-xl flex items-center text-xs font-semibold text-brand hover:bg-brand-soft"
              >
                Staff Admin Dashboard
              </Link>
            </div>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full">{children}</main>

      {/* Boutique Footer */}
      <footer className="bg-brand text-canvas mt-16">
        <div className="max-w-7xl mx-auto px-4 lg:px-8 py-12 grid grid-cols-1 md:grid-cols-3 gap-8">
          <div>
            <p className="font-display text-3xl font-semibold text-canvas">
              Zera Collections
            </p>
            <p className="mt-2.5 text-sm text-canvas/80 leading-relaxed max-w-xs">
              Curated ladies tops, handloom sarees, and festive maxis crafted for timeless Kerala occasions.
            </p>
            <div className="mt-4 flex items-center gap-2 text-xs text-accent">
              <MapPin className="w-4 h-4 shrink-0" />
              <span>Main Road, Meppayur, Kozhikode, Kerala</span>
            </div>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-accent mb-3">
              Collections
            </h3>
            <ul className="flex flex-col gap-2 text-sm text-canvas/85">
              {NAV_LINKS.map((link) => (
                <li key={link.value}>
                  <button
                    type="button"
                    onClick={() => handleCategoryClick(link.value)}
                    className="hover:text-white transition-colors cursor-pointer"
                  >
                    {link.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-accent mb-3">
              Order &amp; Assistance
            </h3>
            <p className="text-sm text-canvas/80 leading-relaxed">
              Need help with blouse sizing, draping, or same-day Meppayur pickup? Message us directly.
            </p>
            <a
              href={buildWhatsAppHref(
                'Hello Zera Collections Meppayur, I would like assistance with an order.',
              )}
              target="_blank"
              rel="noreferrer"
              className="mt-4 inline-flex items-center gap-2 min-h-[44px] px-4 rounded-xl bg-canvas text-brand text-xs font-semibold hover:bg-canvas-muted transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Chat on WhatsApp</span>
            </a>
          </div>
        </div>

        <div className="border-t border-canvas/15">
          <div className="max-w-7xl mx-auto px-4 lg:px-8 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-canvas/70">
            <span>© 2026 Zera Collections, Meppayur.</span>
            <Link
              to="/admin"
              className="text-accent hover:underline font-medium"
            >
              Staff Admin Portal
            </Link>
          </div>
        </div>
      </footer>

      <CartDrawer />
      <CheckoutModal />
      <ToastHost />
    </div>
  );
}
