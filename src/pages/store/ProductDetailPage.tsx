import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useParams } from '@tanstack/react-router';
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  MessageCircle,
  Minus,
  Plus,
  Share2,
  ShoppingBag,
  Truck,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { LOW_STOCK_THRESHOLD } from '../../data/mockData';
import { Product, SizeOption } from '../../types/boutique';
import {
  buildSingleProductWhatsAppMessage,
  buildWhatsAppHref,
  formatINR,
  getDiscountPercent,
} from '../../utils/format';
import { StoreLayout } from '../../components/store/StoreLayout';
import { BoutiqueImage } from '../../components/BoutiqueImage';
import { ProductCard } from '../../components/store/ProductCard';
import { ShareSheet } from '../../components/store/ShareSheet';

export function ProductDetailPage() {
  const { productId } = useParams({ strict: false }) as { productId?: string };
  const { products, addToCart, pushToast } = useStore();

  const product = useMemo(
    () => products.find((item) => item.id === productId),
    [products, productId],
  );

  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [selectedSize, setSelectedSize] = useState<SizeOption>('Free Size');
  const [selectedColor, setSelectedColor] = useState<string>('');
  const [quantity, setQuantity] = useState(1);
  const [sharingProduct, setSharingProduct] = useState<Product | null>(null);
  const touchStartX = useRef<number | null>(null);

  useEffect(() => {
    if (!product) return;
    setActiveImageIdx(0);
    setSelectedSize(product.sizes[0] ?? 'Free Size');
    setSelectedColor(product.colors?.[0]?.name ?? 'Boutique Shade');
    setQuantity(1);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [product?.id]);

  const relatedProducts = useMemo(() => {
    if (!product) return [];
    const sameCategory = products.filter(
      (item) => item.id !== product.id && item.category === product.category,
    );
    const others = products.filter(
      (item) => item.id !== product.id && item.category !== product.category,
    );
    return [...sameCategory, ...others].slice(0, 4);
  }, [products, product]);

  if (!product) {
    return (
      <StoreLayout>
        <div className="max-w-3xl mx-auto px-4 py-20 text-center">
          <h1 className="font-display text-4xl font-semibold text-ink">
            Piece not found
          </h1>
          <p className="text-sm text-ink-muted mt-2">
            This item may have been removed or sold out from our boutique catalog.
          </p>
          <Link
            to="/"
            className="mt-6 inline-flex items-center gap-2 min-h-[48px] px-6 rounded-xl bg-brand text-canvas text-sm font-semibold"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Collection</span>
          </Link>
        </div>
      </StoreLayout>
    );
  }

  const gallery = product.images.length > 0 ? product.images : [''];
  const hasDiscount =
    product.discountPrice !== undefined && product.discountPrice < product.price;
  const effectivePrice = hasDiscount ? product.discountPrice! : product.price;
  const discountPct = hasDiscount
    ? getDiscountPercent(product.price, product.discountPrice)
    : 0;
  const isLow = product.inStock && product.stock <= LOW_STOCK_THRESHOLD;

  const productUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}/product/${product.id}`
      : `/product/${product.id}`;

  const whatsappOrderHref = buildWhatsAppHref(
    buildSingleProductWhatsAppMessage({
      title: product.title,
      size: selectedSize,
      color: selectedColor,
      price: effectivePrice,
      quantity,
      url: productUrl,
    }),
  );

  const handleSwipeStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0]?.clientX ?? null;
  };

  const handleSwipeEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null || gallery.length <= 1) return;
    const delta = (e.changedTouches[0]?.clientX ?? 0) - touchStartX.current;
    if (delta > 45) {
      setActiveImageIdx((prev) => (prev - 1 + gallery.length) % gallery.length);
    } else if (delta < -45) {
      setActiveImageIdx((prev) => (prev + 1) % gallery.length);
    }
    touchStartX.current = null;
  };

  const handleAddToBag = () => {
    addToCart({
      product,
      size: selectedSize,
      color: selectedColor,
      quantity,
      openDrawer: true,
    });
  };

  return (
    <StoreLayout activeCategory={product.category}>
      <div className="max-w-7xl mx-auto px-4 lg:px-8 pt-5 pb-28 lg:pb-12">
        {/* Breadcrumb */}
        <nav
          aria-label="Breadcrumb"
          className="flex items-center gap-2 text-xs text-ink-muted mb-5 overflow-x-auto whitespace-nowrap"
        >
          <Link to="/" className="hover:text-brand inline-flex items-center gap-1">
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Shop</span>
          </Link>
          <span aria-hidden="true">/</span>
          <Link
            to="/"
            search={{ category: product.category }}
            className="hover:text-brand"
          >
            {product.category}
          </Link>
          <span aria-hidden="true">/</span>
          <span className="text-ink truncate">{product.title}</span>
        </nav>

        {/* Main 2-Column Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-12 items-start">
          {/* Left: Swipeable Image Gallery */}
          <div className="lg:col-span-6 lg:sticky lg:top-[88px] flex flex-col gap-3">
            <div
              className="relative aspect-[3/4] rounded-2xl overflow-hidden bg-canvas-muted border border-hairline"
              onTouchStart={handleSwipeStart}
              onTouchEnd={handleSwipeEnd}
            >
              <BoutiqueImage
                key={gallery[activeImageIdx]}
                src={gallery[activeImageIdx]}
                alt={`${product.title} view ${activeImageIdx + 1}`}
                className="w-full h-full object-cover"
              />

              {gallery.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      setActiveImageIdx((prev) => (prev - 1 + gallery.length) % gallery.length)
                    }
                    aria-label="Previous image"
                    className="absolute left-3 top-1/2 -translate-y-1/2 min-h-[44px] min-w-[44px] rounded-full bg-canvas/88 hover:bg-white border border-hairline flex items-center justify-center cursor-pointer"
                  >
                    <ChevronLeft className="w-5 h-5 text-ink" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setActiveImageIdx((prev) => (prev + 1) % gallery.length)
                    }
                    aria-label="Next image"
                    className="absolute right-3 top-1/2 -translate-y-1/2 min-h-[44px] min-w-[44px] rounded-full bg-canvas/88 hover:bg-white border border-hairline flex items-center justify-center cursor-pointer"
                  >
                    <ChevronRight className="w-5 h-5 text-ink" />
                  </button>

                  <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex items-center gap-1.5 px-2.5 py-1.5 rounded-full bg-ink/45 backdrop-blur-xs">
                    {gallery.map((_, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setActiveImageIdx(idx)}
                        aria-label={`View image ${idx + 1}`}
                        className={`h-1.5 rounded-full transition-all cursor-pointer ${
                          idx === activeImageIdx ? 'w-5 bg-canvas' : 'w-1.5 bg-canvas/50'
                        }`}
                      />
                    ))}
                  </div>
                </>
              )}
            </div>

            {gallery.length > 1 && (
              <div className="grid grid-cols-4 gap-2.5">
                {gallery.map((src, idx) => (
                  <button
                    key={`${src.slice(0, 20)}-${idx}`}
                    type="button"
                    onClick={() => setActiveImageIdx(idx)}
                    aria-label={`Select photo ${idx + 1}`}
                    className={`aspect-[3/4] rounded-xl overflow-hidden bg-canvas-muted border transition-all cursor-pointer ${
                      idx === activeImageIdx
                        ? 'border-brand ring-1 ring-brand'
                        : 'border-hairline opacity-75 hover:opacity-100'
                    }`}
                  >
                    <BoutiqueImage
                      src={src}
                      alt={`Thumbnail ${idx + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Right: Contiguous Purchase Module */}
          <div className="lg:col-span-6 flex flex-col gap-5">
            <div>
              <div className="flex items-start justify-between gap-4">
                <p className="text-xs font-medium text-accent-deep">
                  {product.category}
                  {product.festiveTag ? ` · ${product.festiveTag} Edit` : ''} ·{' '}
                  <span className="font-mono text-ink-muted">{product.sku}</span>
                </p>
                <button
                  type="button"
                  onClick={() => setSharingProduct(product)}
                  aria-label="Share this piece"
                  className="min-h-[40px] px-3 rounded-xl border border-hairline bg-white hover:bg-canvas-muted text-xs font-semibold text-ink inline-flex items-center gap-1.5 shrink-0 cursor-pointer"
                >
                  <Share2 className="w-3.5 h-3.5 text-brand" />
                  <span>Share</span>
                </button>
              </div>

              <h1 className="mt-2 font-display text-3xl sm:text-4xl lg:text-[42px] font-semibold text-ink leading-[1.1] text-balance">
                {product.title}
              </h1>

              {/* Price & Discount */}
              <div className="mt-3 flex flex-wrap items-baseline gap-3">
                <span className="font-mono tabular-nums text-2xl sm:text-3xl font-semibold text-ink">
                  {formatINR(effectivePrice)}
                </span>
                {hasDiscount && (
                  <>
                    <span className="font-mono tabular-nums text-base text-ink-muted line-through">
                      {formatINR(product.price)}
                    </span>
                    <span className="text-xs font-semibold text-brand">
                      Save {discountPct}%
                    </span>
                  </>
                )}
              </div>

              {/* Stock Status */}
              <p
                className={`mt-2 text-xs font-semibold ${
                  !product.inStock
                    ? 'text-[#991B1B]'
                    : isLow
                      ? 'text-accent-deep'
                      : 'text-brand'
                }`}
              >
                {!product.inStock
                  ? 'Currently out of stock'
                  : isLow
                    ? `Low stock · Only ${product.stock} left at our Meppayur studio`
                    : `In stock · ${product.stock} available for dispatch`}
              </p>
            </div>

            {product.description && (
              <p className="text-sm sm:text-[15px] text-ink-muted leading-relaxed">
                {product.description}
              </p>
            )}

            {/* Color Swatches */}
            {product.colors && product.colors.length > 0 && (
              <div>
                <div className="flex items-center gap-2 text-sm mb-2.5">
                  <span className="font-semibold text-ink">Shade:</span>
                  <span className="text-ink-muted">{selectedColor}</span>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  {product.colors.map((swatch) => {
                    const active = selectedColor === swatch.name;
                    return (
                      <button
                        key={swatch.name}
                        type="button"
                        onClick={() => setSelectedColor(swatch.name)}
                        aria-label={`Select color ${swatch.name}`}
                        aria-pressed={active}
                        className={`min-h-[44px] min-w-[44px] rounded-full p-1 border transition-all flex items-center justify-center cursor-pointer ${
                          active
                            ? 'border-brand ring-2 ring-brand/25'
                            : 'border-hairline hover:border-brand/40'
                        }`}
                      >
                        <span
                          className="w-7 h-7 rounded-full border border-black/10"
                          style={{ backgroundColor: swatch.hex }}
                        />
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Size Selector Chips */}
            <div>
              <span className="block text-sm font-semibold text-ink mb-2.5">
                Select Size
              </span>
              <div className="flex flex-wrap gap-2">
                {product.sizes.map((size) => {
                  const active = selectedSize === size;
                  return (
                    <button
                      key={size}
                      type="button"
                      onClick={() => setSelectedSize(size)}
                      aria-pressed={active}
                      className={`min-h-[46px] min-w-[56px] px-4 rounded-xl text-sm font-semibold border transition-colors cursor-pointer ${
                        active
                          ? 'bg-brand border-brand text-canvas'
                          : 'bg-white border-hairline text-ink hover:border-brand/45'
                      }`}
                    >
                      {size}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Quantity Stepper */}
            <div>
              <span className="block text-sm font-semibold text-ink mb-2.5">
                Quantity
              </span>
              <div className="inline-flex items-center rounded-xl border border-hairline bg-white">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                  className="min-h-[46px] min-w-[46px] flex items-center justify-center text-ink hover:bg-canvas rounded-l-xl cursor-pointer"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="min-w-[44px] text-center font-mono tabular-nums text-sm font-semibold">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setQuantity((q) => Math.min(Math.max(1, product.stock), q + 1))
                  }
                  aria-label="Increase quantity"
                  className="min-h-[46px] min-w-[46px] flex items-center justify-center text-ink hover:bg-canvas rounded-r-xl cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Desktop Primary & Secondary CTAs */}
            <div className="hidden lg:flex flex-col gap-3 pt-1">
              <a
                href={whatsappOrderHref}
                target="_blank"
                rel="noreferrer"
                onClick={() =>
                  pushToast('Opening pre-filled WhatsApp order message.', 'info')
                }
                className="w-full min-h-[54px] px-6 rounded-xl bg-brand hover:bg-brand-hover text-canvas text-base font-semibold flex items-center justify-center gap-2 transition-colors"
              >
                <MessageCircle className="w-5 h-5 text-accent" />
                <span>Order on WhatsApp</span>
              </a>

              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  disabled={!product.inStock}
                  onClick={handleAddToBag}
                  className="min-h-[48px] px-5 rounded-xl border border-brand bg-white hover:bg-brand-soft disabled:opacity-50 text-brand text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <ShoppingBag className="w-4 h-4" />
                  <span>{product.inStock ? 'Add to Bag' : 'Sold Out'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setSharingProduct(product)}
                  className="min-h-[48px] px-5 rounded-xl border border-hairline bg-white hover:bg-canvas-muted text-ink text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <Share2 className="w-4 h-4 text-brand" />
                  <span>Share / Caption</span>
                </button>
              </div>
            </div>

            {/* Shipping Assurance */}
            <div className="flex items-start gap-3 p-4 rounded-xl bg-brand-soft/70 border border-brand/15 text-xs text-brand">
              <Truck className="w-4 h-4 shrink-0 mt-0.5" />
              <p className="leading-relaxed">
                Free shipping on orders above ₹2,999 across Kerala &amp; India. Same-day pickup available at our Meppayur boutique.
              </p>
            </div>

            {/* Fabric & Care Details */}
            <div className="border-t border-hairline pt-5">
              <h2 className="text-sm font-semibold text-ink mb-3">
                Fabric &amp; Craft Details
              </h2>
              <dl className="divide-y divide-hairline text-sm">
                <div className="py-2.5 flex justify-between gap-4">
                  <dt className="text-ink-muted">Fabric</dt>
                  <dd className="text-right font-medium text-ink">
                    {product.fabric ?? 'Premium boutique silk blend'}
                  </dd>
                </div>
                <div className="py-2.5 flex justify-between gap-4">
                  <dt className="text-ink-muted">Work &amp; Finish</dt>
                  <dd className="text-right font-medium text-ink">
                    {product.work ?? 'Curated festive detailing'}
                  </dd>
                </div>
                <div className="py-2.5 flex justify-between gap-4">
                  <dt className="text-ink-muted">Care</dt>
                  <dd className="text-right font-medium text-ink">
                    {product.care ?? 'Dry clean recommended'}
                  </dd>
                </div>
                <div className="py-2.5 flex justify-between gap-4">
                  <dt className="text-ink-muted">Dispatched From</dt>
                  <dd className="text-right font-medium text-ink">
                    Meppayur, Kozhikode, Kerala
                  </dd>
                </div>
              </dl>
            </div>
          </div>
        </div>

        {/* Related Pieces */}
        {relatedProducts.length > 0 && (
          <section className="mt-14 lg:mt-20 pt-10 border-t border-hairline">
            <h2 className="font-display text-3xl font-semibold text-ink mb-6">
              You may also like
            </h2>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-3.5 gap-y-7 sm:gap-x-6">
              {relatedProducts.map((item) => (
                <ProductCard
                  key={item.id}
                  product={item}
                  onShare={setSharingProduct}
                  onQuickAdd={(p) =>
                    addToCart({
                      product: p,
                      size: p.sizes[0] ?? 'Free Size',
                      color: p.colors?.[0]?.name,
                      quantity: 1,
                      openDrawer: true,
                    })
                  }
                />
              ))}
            </div>
          </section>
        )}
      </div>

      {/* Mobile Sticky Bottom Buy Bar */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 z-30 bg-white/95 backdrop-blur-md border-t border-hairline px-4 py-3 pb-safe">
        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            disabled={!product.inStock}
            onClick={handleAddToBag}
            className="min-h-[48px] px-3 rounded-xl border border-brand bg-white text-brand text-xs font-semibold inline-flex items-center justify-center gap-1.5 disabled:opacity-50 cursor-pointer"
          >
            <ShoppingBag className="w-4 h-4" />
            <span>{product.inStock ? 'Add to Bag' : 'Sold Out'}</span>
          </button>
          <a
            href={whatsappOrderHref}
            target="_blank"
            rel="noreferrer"
            className="min-h-[48px] px-3 rounded-xl bg-brand text-canvas text-xs font-semibold inline-flex items-center justify-center gap-1.5"
          >
            <MessageCircle className="w-4 h-4 text-accent" />
            <span>Order on WhatsApp</span>
          </a>
        </div>
      </div>

      <ShareSheet
        product={sharingProduct}
        onClose={() => setSharingProduct(null)}
      />
    </StoreLayout>
  );
}
