import { useState } from 'react';
import { ArrowRight, Check, Copy } from 'lucide-react';
import { Category, StoreAd } from '../../types/boutique';
import { BoutiqueImage } from '../BoutiqueImage';
import { useStore } from '../../context/StoreContext';

interface StoreAdBannerProps {
  ad: StoreAd;
  onExplore: (target: 'All' | Category | 'New Arrivals') => void;
}

export function StoreAdBanner({ ad, onExplore }: StoreAdBannerProps) {
  const { pushToast } = useStore();
  const [copied, setCopied] = useState(false);

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(ad.promoCode);
    } catch {
      const el = document.createElement('textarea');
      el.value = ad.promoCode;
      document.body.appendChild(el);
      el.select();
      document.execCommand('copy');
      document.body.removeChild(el);
    }
    setCopied(true);
    pushToast(`Promo code ${ad.promoCode} copied.`);
    window.setTimeout(() => setCopied(false), 2000);
  };

  return (
    <section
      aria-label={ad.title}
      className="relative rounded-2xl overflow-hidden border border-hairline bg-brand-deep min-h-[240px] sm:min-h-[260px] flex items-end sm:items-center"
    >
      <BoutiqueImage
        src={ad.imageUrl}
        alt={ad.title}
        className="absolute inset-0 w-full h-full object-cover"
      />
      <div
        className="absolute inset-0 bg-gradient-to-t sm:bg-gradient-to-r from-brand-deep/92 via-brand-deep/72 to-brand-deep/20"
        aria-hidden="true"
      />

      <div className="relative z-10 p-5 sm:p-8 lg:p-10 max-w-xl text-canvas">
        <p className="text-xs font-medium tracking-wide text-accent mb-2">
          {ad.kicker || 'Boutique Feature'}
        </p>
        <h3 className="font-display text-2xl sm:text-3xl lg:text-4xl font-semibold leading-tight text-balance">
          {ad.title}
        </h3>
        {ad.description && (
          <p className="mt-2.5 text-sm text-canvas/88 leading-relaxed max-w-md">
            {ad.description}
          </p>
        )}

        <div className="mt-5 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => onExplore(ad.targetCategory)}
            className="min-h-[46px] px-5 rounded-xl bg-canvas hover:bg-canvas-muted text-brand text-xs sm:text-sm font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer"
          >
            <span>{ad.ctaLabel || 'Explore Now'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>

          {ad.promoCode && (
            <button
              type="button"
              onClick={handleCopyCode}
              className="min-h-[46px] px-4 rounded-xl border border-canvas/40 hover:bg-canvas/10 text-canvas text-xs font-mono inline-flex items-center gap-2 transition-colors cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-accent" />
                  <span>Copied {ad.promoCode}</span>
                </>
              ) : (
                <>
                  <span>Code: {ad.promoCode}</span>
                  <Copy className="w-3.5 h-3.5 text-accent" />
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
