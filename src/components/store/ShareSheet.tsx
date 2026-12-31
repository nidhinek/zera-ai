import { useState } from 'react';
import { Check, Copy, Link2, MessageCircle } from 'lucide-react';
import { Product } from '../../types/boutique';
import {
  buildWhatsAppHref,
  formatINR,
  generateProductCaption,
} from '../../utils/format';
import { BottomSheet } from '../ui/BottomSheet';
import { BoutiqueImage } from '../BoutiqueImage';
import { useStore } from '../../context/StoreContext';

interface ShareSheetProps {
  product: Product | null;
  onClose: () => void;
}

export function ShareSheet({ product, onClose }: ShareSheetProps) {
  const { pushToast } = useStore();
  const [copiedMode, setCopiedMode] = useState<'ig' | 'link' | null>(null);

  if (!product) return null;

  const effectivePrice =
    product.discountPrice && product.discountPrice < product.price
      ? product.discountPrice
      : product.price;
  const productUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}/product/${product.id}`
      : `/product/${product.id}`;

  const whatsappShareText = [
    `Look at this piece from Zera Collections (Meppayur):`,
    `${product.title} — ${formatINR(effectivePrice)}`,
    productUrl,
  ].join('\n');

  const instagramCaption = generateProductCaption({
    title: product.title,
    category: product.category,
    price: product.price,
    discountPrice: product.discountPrice,
    sizes: product.sizes,
    isNewArrival: product.isNewArrival,
    isFeatured: product.isFeatured,
    platform: 'instagram',
  }).concat('\n#MeppayurBoutique #KeralaFashion #KozhikodeStyle');

  const copyText = async (text: string, mode: 'ig' | 'link', msg: string) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const el = document.createElement('textarea');
      el.value = text;
      document.body.appendChild(el);
      el.select();
      document.execCommand('copy');
      document.body.removeChild(el);
    }
    setCopiedMode(mode);
    pushToast(msg);
    window.setTimeout(() => setCopiedMode(null), 2000);
  };

  return (
    <BottomSheet
      open={Boolean(product)}
      onClose={onClose}
      title="Share Piece"
      subtitle={product.title}
    >
      <div className="flex flex-col gap-4">
        <div className="flex items-center gap-3.5 p-3 rounded-xl bg-white border border-hairline">
          <div className="w-14 h-[72px] rounded-lg overflow-hidden bg-canvas-muted shrink-0">
            <BoutiqueImage
              src={product.images[0]}
              alt={product.title}
              className="w-full h-full object-cover"
            />
          </div>
          <div className="min-w-0">
            <p className="text-xs text-ink-muted">{product.category}</p>
            <p className="text-sm font-semibold text-ink truncate">
              {product.title}
            </p>
            <p className="text-sm font-mono tabular-nums font-semibold text-brand mt-0.5">
              {formatINR(effectivePrice)}
            </p>
          </div>
        </div>

        <a
          href={buildWhatsAppHref(whatsappShareText)}
          target="_blank"
          rel="noreferrer"
          onClick={() => {
            pushToast('Opening WhatsApp share message.', 'info');
            onClose();
          }}
          className="w-full min-h-[50px] px-4 rounded-xl bg-brand hover:bg-brand-hover text-canvas text-sm font-semibold flex items-center justify-center gap-2 transition-colors"
        >
          <MessageCircle className="w-4 h-4 text-accent" />
          <span>Share on WhatsApp</span>
        </a>

        <div className="rounded-xl bg-white border border-hairline p-3.5">
          <div className="flex items-center justify-between gap-2 mb-2">
            <span className="text-xs font-semibold text-ink">
              Instagram Caption &amp; Hashtags
            </span>
          </div>
          <pre className="whitespace-pre-wrap break-words font-sans text-xs leading-relaxed text-ink-muted max-h-36 overflow-y-auto">
            {instagramCaption}
          </pre>
          <button
            type="button"
            onClick={() =>
              copyText(instagramCaption, 'ig', 'Instagram caption & hashtags copied.')
            }
            className="mt-3 w-full min-h-[46px] px-4 rounded-xl border border-brand bg-canvas hover:bg-brand-soft text-brand text-sm font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            {copiedMode === 'ig' ? (
              <>
                <Check className="w-4 h-4" />
                <span>Caption Copied</span>
              </>
            ) : (
              <>
                <Copy className="w-4 h-4" />
                <span>Copy Instagram Caption</span>
              </>
            )}
          </button>
        </div>

        <button
          type="button"
          onClick={() => copyText(productUrl, 'link', 'Product link copied.')}
          className="w-full min-h-[46px] px-4 rounded-xl border border-hairline bg-white hover:bg-canvas-muted text-ink text-sm font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
        >
          {copiedMode === 'link' ? (
            <>
              <Check className="w-4 h-4 text-brand" />
              <span>Link Copied</span>
            </>
          ) : (
            <>
              <Link2 className="w-4 h-4 text-ink-muted" />
              <span>Copy Product Link</span>
            </>
          )}
        </button>
      </div>
    </BottomSheet>
  );
}
