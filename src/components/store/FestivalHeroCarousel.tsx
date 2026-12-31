import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { Banner, Category } from '../../types/boutique';
import { BoutiqueImage } from '../BoutiqueImage';

interface FestivalHeroCarouselProps {
  banners: Banner[];
  onExplore: (target: 'All' | Category | 'New Arrivals') => void;
}

export function FestivalHeroCarousel({
  banners,
  onExplore,
}: FestivalHeroCarouselProps) {
  const activeBanners = banners.filter((banner) => banner.active);
  const slides = activeBanners.length > 0 ? activeBanners : banners.slice(0, 1);

  const [index, setIndex] = useState(0);
  const touchStartX = useRef<number | null>(null);
  const safeIndex = slides.length > 0 ? index % slides.length : 0;
  const current = slides[safeIndex];

  useEffect(() => {
    if (slides.length <= 1) return;
    const timer = window.setInterval(() => {
      setIndex((prev) => (prev + 1) % slides.length);
    }, 6500);
    return () => window.clearInterval(timer);
  }, [slides.length]);

  if (!current) return null;

  const goPrev = () => setIndex((prev) => (prev - 1 + slides.length) % slides.length);
  const goNext = () => setIndex((prev) => (prev + 1) % slides.length);

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const delta = (e.changedTouches[0]?.clientX ?? 0) - touchStartX.current;
    if (delta > 50) goPrev();
    else if (delta < -50) goNext();
    touchStartX.current = null;
  };

  return (
    <section
      className="relative w-full overflow-hidden bg-brand-deep min-h-[410px] sm:min-h-[460px] lg:min-h-[520px] flex items-end lg:items-center"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      aria-label="Festival collection highlights"
    >
      {/* Background Image */}
      <BoutiqueImage
        key={current.id}
        src={current.imageUrl}
        alt={current.title}
        className="absolute inset-0 w-full h-full object-cover object-center transition-opacity duration-500"
      />

      {/* Measured Contrast Scrim */}
      <div
        className="absolute inset-0 bg-gradient-to-t lg:bg-gradient-to-r from-brand-deep/92 via-brand-deep/68 to-brand-deep/20"
        aria-hidden="true"
      />

      {/* Editorial Copy */}
      <div className="relative z-10 w-full max-w-7xl mx-auto px-4 lg:px-8 pt-16 pb-14 lg:py-16">
        <div
          className={`max-w-xl text-canvas ${
            current.textAlign === 'center' ? 'mx-auto text-center' : ''
          }`}
        >
          <p className="text-xs font-medium tracking-wide text-accent mb-2.5">
            {current.theme ? `${current.theme} Collection` : 'Festive Edit'}
            {current.promoCode ? ` · Code ${current.promoCode}` : ''}
          </p>
          <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-semibold leading-[1.06] text-balance">
            {current.title}
          </h1>
          <p
            className={`mt-3.5 text-sm sm:text-base text-canvas/88 leading-relaxed max-w-md ${
              current.textAlign === 'center' ? 'mx-auto' : ''
            }`}
          >
            {current.subtitle}
          </p>

          <div
            className={`mt-6 flex flex-wrap items-center gap-3 ${
              current.textAlign === 'center' ? 'justify-center' : ''
            }`}
          >
            <button
              type="button"
              onClick={() => onExplore(current.targetCategory ?? 'All')}
              className="min-h-[48px] px-6 rounded-xl bg-canvas hover:bg-canvas-muted text-brand text-sm font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer"
            >
              <span>{current.ctaLabel || 'Explore Collection'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => onExplore('New Arrivals')}
              className="min-h-[48px] px-5 rounded-xl border border-canvas/45 text-canvas hover:bg-canvas/10 text-sm font-semibold transition-colors cursor-pointer"
            >
              New Arrivals
            </button>
          </div>
        </div>
      </div>

      {/* Controls */}
      {slides.length > 1 && (
        <>
          <div className="hidden sm:flex items-center gap-2 absolute right-6 lg:right-8 bottom-6 z-10">
            <button
              type="button"
              onClick={goPrev}
              aria-label="Previous festival banner"
              className="min-h-[44px] min-w-[44px] rounded-full bg-brand-deep/70 hover:bg-brand-deep border border-canvas/25 text-canvas flex items-center justify-center transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={goNext}
              aria-label="Next festival banner"
              className="min-h-[44px] min-w-[44px] rounded-full bg-brand-deep/70 hover:bg-brand-deep border border-canvas/25 text-canvas flex items-center justify-center transition-colors cursor-pointer"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>

          <div
            className="absolute left-4 lg:left-8 bottom-5 z-10 flex items-center gap-2"
            role="tablist"
            aria-label="Choose festival theme"
          >
            {slides.map((slide, slideIdx) => (
              <button
                key={slide.id}
                type="button"
                role="tab"
                aria-selected={slideIdx === safeIndex}
                aria-label={slide.theme ?? slide.title}
                onClick={() => setIndex(slideIdx)}
                className={`h-2 rounded-full transition-all cursor-pointer ${
                  slideIdx === safeIndex
                    ? 'w-8 bg-accent'
                    : 'w-2 bg-canvas/45 hover:bg-canvas/75'
                }`}
              />
            ))}
          </div>
        </>
      )}
    </section>
  );
}
