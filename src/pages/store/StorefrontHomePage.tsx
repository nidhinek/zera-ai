import { useEffect, useMemo, useState } from 'react';
import { useSearch } from '@tanstack/react-router';
import { MessageCircle, SlidersHorizontal, X } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { Category, Product, SizeOption } from '../../types/boutique';
import { buildWhatsAppHref } from '../../utils/format';
import { NavCollection, StoreLayout } from '../../components/store/StoreLayout';
import { FestivalHeroCarousel } from '../../components/store/FestivalHeroCarousel';
import { ProductCard } from '../../components/store/ProductCard';
import { ShareSheet } from '../../components/store/ShareSheet';
import { StoreAdBanner } from '../../components/store/StoreAdBanner';

type SizeFilter = 'All' | SizeOption;
type PriceFilter = 'All' | 'under4k' | '4kto8k' | 'above8k';
type SortOption = 'featured' | 'newest' | 'priceAsc' | 'priceDesc';

const CATEGORY_CHIPS: { label: string; value: NavCollection }[] = [
  { label: 'All', value: 'All' },
  { label: 'Tops', value: 'Tops' },
  { label: 'Sarees', value: 'Sarees' },
  { label: 'Maxis', value: 'Maxis' },
  { label: 'New Arrivals', value: 'New Arrivals' },
];

const SIZE_CHIPS: SizeFilter[] = ['All', 'S', 'M', 'L', 'XL', 'XXL', 'Free Size'];

const PRICE_CHIPS: { label: string; value: PriceFilter }[] = [
  { label: 'All Prices', value: 'All' },
  { label: 'Under ₹4,000', value: 'under4k' },
  { label: '₹4,000 – ₹8,000', value: '4kto8k' },
  { label: 'Above ₹8,000', value: 'above8k' },
];

function getEffectivePrice(product: Product): number {
  return product.discountPrice && product.discountPrice < product.price
    ? product.discountPrice
    : product.price;
}

export function StorefrontHomePage() {
  const { products, banners, ads, addToCart } = useStore();
  const activeMidAd = ads.find((ad) => ad.active && ad.placement === 'mid-catalog');
  const activeFooterAd = ads.find((ad) => ad.active && ad.placement === 'above-footer');
  const routeSearch = useSearch({ strict: false }) as {
    category?: string;
    q?: string;
  };

  const [categoryFilter, setCategoryFilter] = useState<NavCollection>('All');
  const [sizeFilter, setSizeFilter] = useState<SizeFilter>('All');
  const [priceFilter, setPriceFilter] = useState<PriceFilter>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('featured');
  const [filtersExpanded, setFiltersExpanded] = useState(false);
  const [sharingProduct, setSharingProduct] = useState<Product | null>(null);

  useEffect(() => {
    if (routeSearch?.category) {
      const allowed: NavCollection[] = ['All', 'Tops', 'Sarees', 'Maxis', 'New Arrivals'];
      if (allowed.includes(routeSearch.category as NavCollection)) {
        setCategoryFilter(routeSearch.category as NavCollection);
      }
    }
    if (typeof routeSearch?.q === 'string') {
      setSearchQuery(routeSearch.q);
    }
  }, [routeSearch?.category, routeSearch?.q]);

  const handleHeroExplore = (target: 'All' | Category | 'New Arrivals') => {
    setCategoryFilter(target);
    const el = document.getElementById('collection-grid');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const filteredProducts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    const list = products.filter((item) => {
      if (categoryFilter === 'New Arrivals' && !item.isNewArrival) return false;
      if (
        categoryFilter !== 'All' &&
        categoryFilter !== 'New Arrivals' &&
        item.category !== categoryFilter
      ) {
        return false;
      }
      if (sizeFilter !== 'All' && !item.sizes.includes(sizeFilter)) return false;

      const price = getEffectivePrice(item);
      if (priceFilter === 'under4k' && price >= 4000) return false;
      if (priceFilter === '4kto8k' && (price < 4000 || price > 8000)) return false;
      if (priceFilter === 'above8k' && price <= 8000) return false;

      if (
        query &&
        !item.title.toLowerCase().includes(query) &&
        !item.category.toLowerCase().includes(query) &&
        !(item.fabric ?? '').toLowerCase().includes(query) &&
        !(item.festiveTag ?? '').toLowerCase().includes(query)
      ) {
        return false;
      }
      return true;
    });

    if (sortBy === 'priceAsc') {
      return [...list].sort((a, b) => getEffectivePrice(a) - getEffectivePrice(b));
    }
    if (sortBy === 'priceDesc') {
      return [...list].sort((a, b) => getEffectivePrice(b) - getEffectivePrice(a));
    }
    if (sortBy === 'newest') {
      return [...list].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    }
    return [...list].sort((a, b) => Number(b.isFeatured) - Number(a.isFeatured));
  }, [products, categoryFilter, sizeFilter, priceFilter, searchQuery, sortBy]);

  const hasActiveFilters =
    categoryFilter !== 'All' ||
    sizeFilter !== 'All' ||
    priceFilter !== 'All' ||
    searchQuery.trim().length > 0;

  const resetFilters = () => {
    setCategoryFilter('All');
    setSizeFilter('All');
    setPriceFilter('All');
    setSearchQuery('');
  };

  return (
    <StoreLayout
      activeCategory={categoryFilter}
      searchQuery={searchQuery}
      onSearchChange={setSearchQuery}
      onSelectCategory={setCategoryFilter}
    >
      {/* Full-Width Festival Hero Carousel */}
      <FestivalHeroCarousel banners={banners} onExplore={handleHeroExplore} />

      {/* Product Grid & Filters */}
      <section
        id="collection-grid"
        className="max-w-7xl mx-auto px-4 lg:px-8 pt-10 lg:pt-14 scroll-mt-20"
      >
        {/* Section Heading & Sort */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-hairline">
          <div>
            <p className="text-xs font-medium text-accent-deep mb-1">
              Meppayur Boutique Edit
            </p>
            <h2 className="font-display text-3xl lg:text-4xl font-semibold text-ink leading-tight">
              {categoryFilter === 'All' ? 'Curated Collection' : categoryFilter}
            </h2>
          </div>

          <div className="flex items-center justify-between sm:justify-end gap-3">
            <span className="text-xs text-ink-muted font-mono tabular-nums whitespace-nowrap">
              {filteredProducts.length} pieces
            </span>
            <label htmlFor="store-sort" className="sr-only">
              Sort products
            </label>
            <select
              id="store-sort"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="min-h-[42px] px-3 rounded-xl border border-hairline bg-white text-xs font-semibold text-ink focus-visible:outline-2 focus-visible:outline-brand cursor-pointer"
            >
              <option value="featured">Sort: Featured</option>
              <option value="newest">Sort: Newest</option>
              <option value="priceAsc">Price: Low to High</option>
              <option value="priceDesc">Price: High to Low</option>
            </select>
          </div>
        </div>

        {/* Category Filter Row + Mobile Refine Toggle */}
        <div className="pt-4 flex flex-col gap-3">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
              {CATEGORY_CHIPS.map((chip) => {
                const active = categoryFilter === chip.value;
                return (
                  <button
                    key={chip.value}
                    type="button"
                    onClick={() => setCategoryFilter(chip.value)}
                    className={`min-h-[42px] px-4 rounded-xl text-xs sm:text-sm font-semibold border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'bg-brand border-brand text-canvas'
                        : 'bg-white border-hairline text-ink hover:border-brand/45'
                    }`}
                  >
                    {chip.label}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => setFiltersExpanded((v) => !v)}
              aria-expanded={filtersExpanded}
              className="lg:hidden min-h-[42px] px-3.5 rounded-xl border border-hairline bg-white text-xs font-semibold text-ink inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <SlidersHorizontal className="w-3.5 h-3.5 text-brand" />
              <span>Filter</span>
            </button>
          </div>

          {/* Size & Price Filter Chips (Always visible on desktop, toggleable on mobile) */}
          <div
            className={`${
              filtersExpanded ? 'flex' : 'hidden lg:flex'
            } flex-col lg:flex-row lg:items-center justify-between gap-3 pt-1`}
          >
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-xs font-medium text-ink-muted mr-1">Size:</span>
              {SIZE_CHIPS.map((size) => {
                const active = sizeFilter === size;
                return (
                  <button
                    key={size}
                    type="button"
                    onClick={() => setSizeFilter(size)}
                    className={`min-h-[38px] px-3 rounded-lg text-xs font-semibold border transition-colors whitespace-nowrap cursor-pointer ${
                      active
                        ? 'bg-brand-soft border-brand text-brand'
                        : 'bg-white border-hairline text-ink-muted hover:text-ink'
                    }`}
                  >
                    {size === 'All' ? 'All Sizes' : size}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-xs font-medium text-ink-muted mr-1">Price:</span>
              {PRICE_CHIPS.map((chip) => {
                const active = priceFilter === chip.value;
                return (
                  <button
                    key={chip.value}
                    type="button"
                    onClick={() => setPriceFilter(chip.value)}
                    className={`min-h-[38px] px-3 rounded-lg text-xs font-semibold border transition-colors whitespace-nowrap cursor-pointer ${
                      active
                        ? 'bg-accent-soft border-accent text-accent-deep'
                        : 'bg-white border-hairline text-ink-muted hover:text-ink'
                    }`}
                  >
                    {chip.label}
                  </button>
                );
              })}
            </div>
          </div>

          {hasActiveFilters && (
            <div className="flex items-center justify-between gap-2 pt-1">
              <span className="text-xs text-ink-muted">
                Active filters applied
                {searchQuery.trim() ? ` for "${searchQuery.trim()}"` : ''}
              </span>
              <button
                type="button"
                onClick={resetFilters}
                className="min-h-[36px] inline-flex items-center gap-1 text-xs font-semibold text-brand hover:underline cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
                <span>Clear all</span>
              </button>
            </div>
          )}
        </div>

        {/* 2-col Mobile / 4-col Desktop Product Grid */}
        {filteredProducts.length === 0 ? (
          <div className="mt-10 rounded-2xl bg-white border border-hairline py-14 px-6 text-center">
            <p className="font-display text-3xl font-semibold text-ink">
              No pieces match those filters
            </p>
            <p className="text-sm text-ink-muted mt-1.5">
              Try widening your size or price range to browse the full boutique edit.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="mt-5 min-h-[46px] px-6 rounded-xl bg-brand text-canvas text-sm font-semibold cursor-pointer"
            >
              Show All Pieces
            </button>
          </div>
        ) : (
          <div className="mt-6 grid grid-cols-2 lg:grid-cols-4 gap-x-3.5 gap-y-7 sm:gap-x-6 sm:gap-y-10">
            {filteredProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onShare={setSharingProduct}
                onQuickAdd={(item) =>
                  addToCart({
                    product: item,
                    size: item.sizes[0] ?? 'Free Size',
                    color: item.colors?.[0]?.name,
                    quantity: 1,
                    openDrawer: true,
                  })
                }
              />
            ))}
          </div>
        )}
      </section>

      {/* Mid-Catalog Custom Advertisement */}
      {activeMidAd && (
        <div className="max-w-7xl mx-auto px-4 lg:px-8 mt-12 lg:mt-16">
          <StoreAdBanner ad={activeMidAd} onExplore={handleHeroExplore} />
        </div>
      )}

      {/* Single Calm Boutique Story Band */}
      <section className="max-w-7xl mx-auto px-4 lg:px-8 mt-12 lg:mt-16">
        <div className="rounded-2xl bg-white border border-hairline p-6 sm:p-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="max-w-2xl">
            <p className="text-xs font-medium text-accent-deep mb-2">
              Meppayur, Kerala · Direct Boutique Ordering
            </p>
            <h2 className="font-display text-3xl lg:text-4xl font-semibold text-ink leading-tight text-balance">
              Thoughtfully handpicked drapes with personal WhatsApp styling
            </h2>
            <p className="mt-2.5 text-sm sm:text-base text-ink-muted leading-relaxed">
              Every saree, maxi, and festive top is inspected at our Meppayur studio before dispatch across Kerala and India. Reach out for close-up fabric videos, size guidance, or custom tassel finishing.
            </p>
          </div>
          <a
            href={buildWhatsAppHref(
              'Hello Zera Collections, could you help me pick an outfit for an upcoming celebration?',
            )}
            target="_blank"
            rel="noreferrer"
            className="min-h-[50px] px-6 rounded-xl bg-brand hover:bg-brand-hover text-canvas text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap shrink-0 self-start lg:self-auto"
          >
            <MessageCircle className="w-4 h-4 text-accent" />
            <span>Ask Our Stylist</span>
          </a>
        </div>
      </section>

      {/* Above-Footer Custom Advertisement */}
      {activeFooterAd && (
        <div className="max-w-7xl mx-auto px-4 lg:px-8 mt-10 lg:mt-12">
          <StoreAdBanner ad={activeFooterAd} onExplore={handleHeroExplore} />
        </div>
      )}

      <ShareSheet
        product={sharingProduct}
        onClose={() => setSharingProduct(null)}
      />
    </StoreLayout>
  );
}
