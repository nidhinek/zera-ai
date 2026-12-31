import { Link } from '@tanstack/react-router';
import { Share2, ShoppingBag } from 'lucide-react';
import { Product } from '../../types/boutique';
import { formatINR, getDiscountPercent } from '../../utils/format';
import { BoutiqueImage } from '../BoutiqueImage';

interface ProductCardProps {
  product: Product;
  onShare: (product: Product) => void;
  onQuickAdd: (product: Product) => void;
}

export function ProductCard({ product, onShare, onQuickAdd }: ProductCardProps) {
  const hasDiscount =
    product.discountPrice !== undefined && product.discountPrice < product.price;
  const effectivePrice = hasDiscount ? product.discountPrice! : product.price;
  const discountPct = hasDiscount
    ? getDiscountPercent(product.price, product.discountPrice)
    : 0;

  return (
    <article className="group flex flex-col bg-transparent">
      {/* Uniform 3:4 Portrait Image Frame */}
      <div className="relative aspect-[3/4] rounded-2xl overflow-hidden bg-canvas-muted border border-hairline">
        <Link
          to="/product/$productId"
          params={{ productId: product.id }}
          className="block w-full h-full"
          aria-label={product.title}
        >
          <BoutiqueImage
            src={product.images[0]}
            alt={product.title}
            fallbackLabel={product.category}
            className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
          />
        </Link>

        {/* Single understated editorial label if discounted or new */}
        {(discountPct > 0 || product.isNewArrival) && (
          <div className="pointer-events-none absolute top-2.5 left-2.5 px-2.5 py-1 rounded-lg bg-canvas/92 backdrop-blur-xs text-[11px] font-semibold text-brand border border-hairline">
            {discountPct > 0 ? `${discountPct}% off` : 'New'}
          </div>
        )}

        {/* One-Tap Share Button */}
        <button
          type="button"
          onClick={() => onShare(product)}
          aria-label={`Share ${product.title}`}
          className="absolute top-2.5 right-2.5 min-h-[38px] min-w-[38px] rounded-full bg-canvas/92 hover:bg-white border border-hairline text-ink flex items-center justify-center transition-colors cursor-pointer"
        >
          <Share2 className="w-4 h-4 text-brand" />
        </button>

        {/* Quick Add Button */}
        {product.inStock && (
          <button
            type="button"
            onClick={() => onQuickAdd(product)}
            aria-label={`Add ${product.title} to bag`}
            className="absolute right-2.5 bottom-2.5 min-h-[38px] px-3 rounded-xl bg-brand/92 hover:bg-brand text-canvas text-xs font-semibold inline-flex items-center gap-1.5 backdrop-blur-xs transition-colors cursor-pointer"
          >
            <ShoppingBag className="w-3.5 h-3.5 text-accent" />
            <span className="hidden sm:inline">Add</span>
          </button>
        )}
      </div>

      {/* Clean Unboxed Card Metadata */}
      <div className="pt-3 flex flex-col gap-1 flex-1">
        <p className="text-[11px] sm:text-xs text-ink-muted truncate">
          {product.category}
          {product.festiveTag ? ` · ${product.festiveTag}` : ''}
        </p>

        <Link
          to="/product/$productId"
          params={{ productId: product.id }}
          className="text-sm sm:text-[15px] font-semibold text-ink leading-snug hover:text-brand transition-colors line-clamp-2"
        >
          {product.title}
        </Link>

        <div className="mt-auto pt-1 flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
          <span className="font-mono tabular-nums text-sm sm:text-[15px] font-semibold text-ink">
            {formatINR(effectivePrice)}
          </span>
          {hasDiscount && (
            <span className="font-mono tabular-nums text-xs text-ink-muted line-through">
              {formatINR(product.price)}
            </span>
          )}
          {!product.inStock && (
            <span className="text-xs font-medium text-[#991B1B]">Sold out</span>
          )}
        </div>
      </div>
    </article>
  );
}
