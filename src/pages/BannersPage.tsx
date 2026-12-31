import { useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Check,
  Copy,
  ImagePlus,
  Megaphone,
  Palette,
  Pencil,
  Plus,
  Trash2,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import {
  BANNER_PRESET_IMAGES,
  BOUTIQUE_IMAGES,
  BRAND_THEMES,
} from '../data/mockData';
import {
  AdPlacement,
  Banner,
  Category,
  FestiveTheme,
  StoreAd,
} from '../types/boutique';
import { compressImageToDataUrl } from '../utils/format';
import { BoutiqueImage } from '../components/BoutiqueImage';
import { BottomSheet } from '../components/ui/BottomSheet';
import { ToggleSwitch } from '../components/ui/ToggleSwitch';

type CustomizerTab = 'banners' | 'ads' | 'theme';
type LinkTarget = 'All' | Category | 'New Arrivals';

const FESTIVE_THEMES: FestiveTheme[] = ['Onam', 'Eid', 'Christmas', 'Seasonal'];
const LINK_TARGETS: LinkTarget[] = ['All', 'Sarees', 'Maxis', 'Tops', 'New Arrivals'];

export function BannersPage() {
  const {
    banners,
    addBanner,
    updateBanner,
    toggleBannerActive,
    reorderBanner,
    deleteBanner,
    ads,
    addAd,
    updateAd,
    toggleAdActive,
    deleteAd,
    brandTheme,
    setBrandTheme,
    pushToast,
  } = useStore();

  const [tab, setTab] = useState<CustomizerTab>('banners');

  // Banner editor state
  const bannerFileRef = useRef<HTMLInputElement | null>(null);
  const [bannerSheetOpen, setBannerSheetOpen] = useState(false);
  const [editingBannerId, setEditingBannerId] = useState<string | null>(null);
  const [bTitle, setBTitle] = useState('');
  const [bSubtitle, setBSubtitle] = useState('');
  const [bPromoCode, setBPromoCode] = useState('');
  const [bCtaLabel, setBCtaLabel] = useState('Explore Edit');
  const [bTheme, setBTheme] = useState<FestiveTheme>('Seasonal');
  const [bTarget, setBTarget] = useState<LinkTarget>('All');
  const [bAlign, setBAlign] = useState<'left' | 'center'>('left');
  const [bImageUrl, setBImageUrl] = useState<string>(BOUTIQUE_IMAGES.promoBlush);
  const [bActive, setBActive] = useState(true);
  const [bError, setBError] = useState<string | null>(null);
  const [bConfirmDelete, setBConfirmDelete] = useState(false);

  // Ad editor state
  const adFileRef = useRef<HTMLInputElement | null>(null);
  const [adSheetOpen, setAdSheetOpen] = useState(false);
  const [editingAdId, setEditingAdId] = useState<string | null>(null);
  const [aKicker, setAKicker] = useState('Boutique Offer');
  const [aTitle, setATitle] = useState('');
  const [aDesc, setADesc] = useState('');
  const [aPromo, setAPromo] = useState('');
  const [aCta, setACta] = useState('Shop Now');
  const [aTarget, setATarget] = useState<LinkTarget>('New Arrivals');
  const [aPlacement, setAPlacement] = useState<AdPlacement>('mid-catalog');
  const [aImage, setAImage] = useState<string>(BOUTIQUE_IMAGES.promoPackaging);
  const [aActive, setAActive] = useState(true);
  const [aError, setAError] = useState<string | null>(null);
  const [aConfirmDelete, setAConfirmDelete] = useState(false);

  const previewBanner = banners.find((banner) => banner.active) ?? banners[0] ?? null;

  const openAddBanner = () => {
    setEditingBannerId(null);
    setBTitle('');
    setBSubtitle('');
    setBPromoCode('');
    setBCtaLabel('Shop Festive Edit');
    setBTheme('Seasonal');
    setBTarget('New Arrivals');
    setBAlign('left');
    setBImageUrl(BOUTIQUE_IMAGES.promoBlush);
    setBActive(true);
    setBError(null);
    setBConfirmDelete(false);
    setBannerSheetOpen(true);
  };

  const openEditBanner = (banner: Banner) => {
    setEditingBannerId(banner.id);
    setBTitle(banner.title);
    setBSubtitle(banner.subtitle);
    setBPromoCode(banner.promoCode);
    setBCtaLabel(banner.ctaLabel);
    setBTheme(banner.theme ?? 'Seasonal');
    setBTarget(banner.targetCategory ?? 'All');
    setBAlign(banner.textAlign ?? 'left');
    setBImageUrl(banner.imageUrl);
    setBActive(banner.active);
    setBError(null);
    setBConfirmDelete(false);
    setBannerSheetOpen(true);
  };

  const openAddAd = () => {
    setEditingAdId(null);
    setAKicker('Boutique Offer');
    setATitle('');
    setADesc('');
    setAPromo('');
    setACta('Explore Offer');
    setATarget('New Arrivals');
    setAPlacement('mid-catalog');
    setAImage(BOUTIQUE_IMAGES.promoPackaging);
    setAActive(true);
    setAError(null);
    setAConfirmDelete(false);
    setAdSheetOpen(true);
  };

  const openEditAd = (ad: StoreAd) => {
    setEditingAdId(ad.id);
    setAKicker(ad.kicker);
    setATitle(ad.title);
    setADesc(ad.description);
    setAPromo(ad.promoCode);
    setACta(ad.ctaLabel);
    setATarget(ad.targetCategory);
    setAPlacement(ad.placement);
    setAImage(ad.imageUrl);
    setAActive(ad.active);
    setAError(null);
    setAConfirmDelete(false);
    setAdSheetOpen(true);
  };

  const handleUpload = async (
    file: File | undefined,
    onDone: (url: string) => void,
    inputRef: React.RefObject<HTMLInputElement | null>,
  ) => {
    if (!file) return;
    try {
      const encoded = await compressImageToDataUrl(file, 1280);
      onDone(encoded);
      pushToast('Image uploaded.');
    } catch {
      pushToast('Unable to read image.', 'warning');
    } finally {
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  const handleSaveBanner = () => {
    if (!bTitle.trim()) {
      setBError('Please enter a banner headline.');
      return;
    }
    setBError(null);
    const payload = {
      title: bTitle.trim(),
      subtitle: bSubtitle.trim(),
      promoCode: bPromoCode.trim().toUpperCase(),
      ctaLabel: bCtaLabel.trim() || 'Explore Edit',
      theme: bTheme,
      targetCategory: bTarget,
      textAlign: bAlign,
      imageUrl: bImageUrl || BOUTIQUE_IMAGES.promoBlush,
      active: bActive,
    };
    if (editingBannerId) updateBanner(editingBannerId, payload);
    else addBanner(payload);
    setBannerSheetOpen(false);
  };

  const handleSaveAd = () => {
    if (!aTitle.trim()) {
      setAError('Please enter an advertisement headline.');
      return;
    }
    setAError(null);
    const payload = {
      kicker: aKicker.trim() || 'Boutique Feature',
      title: aTitle.trim(),
      description: aDesc.trim(),
      promoCode: aPromo.trim().toUpperCase(),
      ctaLabel: aCta.trim() || 'Shop Now',
      targetCategory: aTarget,
      placement: aPlacement,
      imageUrl: aImage || BOUTIQUE_IMAGES.promoPackaging,
      active: aActive,
    };
    if (editingAdId) updateAd(editingAdId, payload);
    else addAd(payload);
    setAdSheetOpen(false);
  };

  const handleCopyCode = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      pushToast(`Promo code ${code} copied.`);
    } catch {
      pushToast(`Promo code: ${code}`, 'info');
    }
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Section Tabs */}
      <div
        className="inline-flex items-center p-1 rounded-xl bg-canvas-muted self-start max-w-full overflow-x-auto no-scrollbar"
        role="tablist"
        aria-label="Storefront customization sections"
      >
        {(
          [
            { id: 'banners', label: 'Hero Banners', icon: ImagePlus },
            { id: 'ads', label: 'Storefront Ads', icon: Megaphone },
            { id: 'theme', label: 'Color Theme', icon: Palette },
          ] as { id: CustomizerTab; label: string; icon: typeof Palette }[]
        ).map((item) => {
          const Icon = item.icon;
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setTab(item.id)}
              className={`min-h-[42px] px-4 rounded-lg text-xs sm:text-sm font-semibold inline-flex items-center gap-2 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                active
                  ? 'bg-brand text-canvas'
                  : 'text-ink-muted hover:text-ink'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: HOME HERO BANNERS */}
      {tab === 'banners' && (
        <div className="flex flex-col gap-6">
          <section className="flex flex-col gap-3">
            <div className="flex items-end justify-between gap-4">
              <div>
                <p className="text-xs font-medium text-accent-deep mb-1">
                  Live Hero Preview
                </p>
                <h2 className="font-display text-2xl sm:text-3xl font-semibold text-ink">
                  {previewBanner?.active ? 'First slide shown on homepage' : 'Draft hero preview'}
                </h2>
              </div>
              <button
                type="button"
                onClick={openAddBanner}
                className="min-h-[44px] px-4 rounded-xl bg-brand hover:bg-brand-hover text-canvas text-sm font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Plus className="w-4 h-4 text-accent" />
                <span>Add Banner</span>
              </button>
            </div>

            {previewBanner && (
              <div className="relative rounded-2xl overflow-hidden border border-hairline bg-brand-deep min-h-[220px] sm:min-h-[270px] flex items-end sm:items-center">
                <BoutiqueImage
                  src={previewBanner.imageUrl}
                  alt={previewBanner.title}
                  className="absolute inset-0 w-full h-full object-cover"
                />
                <div
                  className="absolute inset-0 bg-gradient-to-t sm:bg-gradient-to-r from-brand-deep/92 via-brand-deep/68 to-transparent"
                  aria-hidden="true"
                />
                <div
                  className={`relative z-10 p-5 sm:p-8 max-w-xl text-canvas w-full ${
                    previewBanner.textAlign === 'center' ? 'mx-auto text-center' : ''
                  }`}
                >
                  <p className="text-xs font-medium text-accent mb-2">
                    {previewBanner.theme ?? 'Festive'} Collection
                    {previewBanner.promoCode ? ` · Code ${previewBanner.promoCode}` : ''}
                  </p>
                  <h3 className="font-display text-3xl sm:text-4xl font-semibold leading-tight text-balance">
                    {previewBanner.title}
                  </h3>
                  {previewBanner.subtitle && (
                    <p
                      className={`mt-2 text-sm text-canvas/85 leading-relaxed max-w-md ${
                        previewBanner.textAlign === 'center' ? 'mx-auto' : ''
                      }`}
                    >
                      {previewBanner.subtitle}
                    </p>
                  )}
                  <div className="mt-4 inline-flex items-center min-h-[42px] px-5 rounded-xl bg-canvas text-brand text-xs font-semibold">
                    {previewBanner.ctaLabel}
                  </div>
                </div>
              </div>
            )}
          </section>

          <section className="flex flex-col gap-3">
            <h3 className="text-base font-semibold text-ink">
              Carousel Slides ({banners.length})
            </h3>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {banners.map((banner, index) => (
                <article
                  key={banner.id}
                  className="rounded-2xl bg-white border border-hairline overflow-hidden flex flex-col"
                >
                  <div className="relative aspect-[16/9] bg-canvas-muted">
                    <BoutiqueImage
                      src={banner.imageUrl}
                      alt={banner.title}
                      className="w-full h-full object-cover"
                    />
                    <div
                      className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent"
                      aria-hidden="true"
                    />
                    <div className="absolute bottom-3 left-4 right-4 flex items-end justify-between gap-2 text-white">
                      <div className="min-w-0">
                        <p className="text-[11px] text-white/80">
                          Slide {index + 1} · {banner.theme ?? 'Seasonal'} →{' '}
                          {banner.targetCategory ?? 'All'}
                        </p>
                        <h4 className="font-display text-2xl font-semibold leading-tight truncate">
                          {banner.title}
                        </h4>
                      </div>
                    </div>
                  </div>

                  <div className="p-4 flex flex-col gap-3 flex-1">
                    {banner.subtitle && (
                      <p className="text-sm text-ink-muted leading-relaxed">
                        {banner.subtitle}
                      </p>
                    )}

                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-ink-muted">
                      {banner.promoCode ? (
                        <button
                          type="button"
                          onClick={() => handleCopyCode(banner.promoCode)}
                          className="min-h-[36px] inline-flex items-center gap-1.5 font-mono font-medium text-accent-deep hover:underline cursor-pointer"
                        >
                          <span>Code: {banner.promoCode}</span>
                          <Copy className="w-3.5 h-3.5" />
                        </button>
                      ) : (
                        <span>No promo code</span>
                      )}
                      <span>Align: {banner.textAlign === 'center' ? 'Center' : 'Left'}</span>
                    </div>

                    <div className="mt-auto pt-3 border-t border-hairline flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5">
                        <ToggleSwitch
                          compact
                          checked={banner.active}
                          onChange={() => toggleBannerActive(banner.id)}
                          label={`Toggle ${banner.title} active`}
                        />
                        <span className="text-xs font-medium text-ink">
                          {banner.active ? 'Live' : 'Hidden'}
                        </span>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          disabled={index === 0}
                          onClick={() => reorderBanner(banner.id, 'up')}
                          aria-label="Move banner earlier"
                          className="min-h-[42px] min-w-[42px] rounded-xl border border-hairline bg-canvas hover:bg-canvas-muted disabled:opacity-35 flex items-center justify-center cursor-pointer"
                        >
                          <ArrowUp className="w-4 h-4 text-ink" />
                        </button>
                        <button
                          type="button"
                          disabled={index === banners.length - 1}
                          onClick={() => reorderBanner(banner.id, 'down')}
                          aria-label="Move banner later"
                          className="min-h-[42px] min-w-[42px] rounded-xl border border-hairline bg-canvas hover:bg-canvas-muted disabled:opacity-35 flex items-center justify-center cursor-pointer"
                        >
                          <ArrowDown className="w-4 h-4 text-ink" />
                        </button>
                        <button
                          type="button"
                          onClick={() => openEditBanner(banner)}
                          className="min-h-[42px] px-3.5 rounded-xl border border-hairline bg-canvas hover:border-brand/45 text-xs font-semibold text-ink inline-flex items-center gap-1.5 cursor-pointer"
                        >
                          <Pencil className="w-3.5 h-3.5 text-brand" />
                          <span>Edit</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* TAB 2: IN-STORE ADVERTISEMENTS */}
      {tab === 'ads' && (
        <div className="flex flex-col gap-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div>
              <p className="text-xs font-medium text-accent-deep mb-1">
                Promotional Placements
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-semibold text-ink">
                In-Store Advertisements
              </h2>
              <p className="text-sm text-ink-muted mt-1">
                Run your own boutique offers, gift-wrapping promos, or studio visit invites directly inside the homepage.
              </p>
            </div>
            <button
              type="button"
              onClick={openAddAd}
              className="min-h-[44px] px-4 rounded-xl bg-brand hover:bg-brand-hover text-canvas text-sm font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 self-start sm:self-auto cursor-pointer"
            >
              <Plus className="w-4 h-4 text-accent" />
              <span>Add Advertisement</span>
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {ads.map((ad) => (
              <article
                key={ad.id}
                className="rounded-2xl bg-white border border-hairline overflow-hidden flex flex-col"
              >
                <div className="relative aspect-[16/9] bg-brand-deep">
                  <BoutiqueImage
                    src={ad.imageUrl}
                    alt={ad.title}
                    className="w-full h-full object-cover"
                  />
                  <div
                    className="absolute inset-0 bg-gradient-to-r from-brand-deep/90 via-brand-deep/60 to-transparent"
                    aria-hidden="true"
                  />
                  <div className="absolute inset-0 p-5 flex flex-col justify-end text-canvas">
                    <p className="text-[11px] text-accent font-medium mb-1">
                      {ad.placement === 'mid-catalog' ? 'Mid-Catalog Spot' : 'Above Footer Spot'}
                    </p>
                    <h3 className="font-display text-2xl font-semibold leading-tight">
                      {ad.title}
                    </h3>
                  </div>
                </div>

                <div className="p-4 flex flex-col gap-3 flex-1">
                  <p className="text-sm text-ink-muted leading-relaxed">
                    {ad.description}
                  </p>
                  <p className="text-xs text-ink-muted font-mono">
                    {ad.promoCode ? `Code: ${ad.promoCode} · ` : ''}CTA: {ad.ctaLabel} → {ad.targetCategory}
                  </p>

                  <div className="mt-auto pt-3 border-t border-hairline flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <ToggleSwitch
                        compact
                        checked={ad.active}
                        onChange={() => toggleAdActive(ad.id)}
                        label={`Toggle ad ${ad.title}`}
                      />
                      <span className="text-xs font-semibold text-ink">
                        {ad.active ? 'Showing' : 'Hidden'}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => openEditAd(ad)}
                      className="min-h-[42px] px-4 rounded-xl border border-hairline bg-canvas hover:border-brand/45 text-xs font-semibold text-ink inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Pencil className="w-3.5 h-3.5 text-brand" />
                      <span>Edit Ad</span>
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: LIVE BRAND COLOR THEME */}
      {tab === 'theme' && (
        <div className="flex flex-col gap-5">
          <div>
            <p className="text-xs font-medium text-accent-deep mb-1">
              Boutique Palette
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-ink">
              Choose your storefront color theme
            </h2>
            <p className="text-sm text-ink-muted mt-1 max-w-2xl">
              Tap any palette below to instantly restyle the entire customer storefront, charts, buttons, and admin dashboard. Blush Rose is selected by default for a soft, upscale women&apos;s boutique look.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {BRAND_THEMES.map((theme) => {
              const active = brandTheme === theme.id;
              return (
                <button
                  key={theme.id}
                  type="button"
                  onClick={() => setBrandTheme(theme.id)}
                  aria-pressed={active}
                  className={`text-left rounded-2xl p-5 border transition-all flex flex-col gap-4 cursor-pointer bg-white ${
                    active
                      ? 'border-brand ring-2 ring-brand/20'
                      : 'border-hairline hover:border-brand/45'
                  }`}
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                      {theme.swatches.map((hex, i) => (
                        <span
                          key={`${theme.id}-${i}`}
                          className="w-9 h-9 rounded-full border border-black/10"
                          style={{ backgroundColor: hex }}
                          aria-hidden="true"
                        />
                      ))}
                    </div>
                    {active && (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-brand">
                        <Check className="w-4 h-4" />
                        <span>Active</span>
                      </span>
                    )}
                  </div>

                  <div>
                    <h3 className="font-display text-2xl font-semibold text-ink">
                      {theme.name}
                    </h3>
                    <p className="text-xs text-ink-muted mt-1 leading-relaxed">
                      {theme.tagline}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* BANNER EDIT / ADD SHEET */}
      <BottomSheet
        open={bannerSheetOpen}
        onClose={() => setBannerSheetOpen(false)}
        title={editingBannerId ? 'Customize Home Banner' : 'Add Home Banner'}
        subtitle="Pick a studio preset or upload your own photo"
      >
        <div className="flex flex-col gap-4">
          <div>
            <span className="block text-sm font-semibold text-ink mb-2">
              Banner Photo
            </span>
            <input
              ref={bannerFileRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) =>
                handleUpload(e.target.files?.[0], setBImageUrl, bannerFileRef)
              }
            />
            <div className="relative aspect-[16/9] rounded-xl overflow-hidden border border-hairline bg-canvas-muted mb-2.5">
              <BoutiqueImage
                src={bImageUrl}
                alt="Banner preview"
                className="w-full h-full object-cover"
              />
            </div>

            <div className="grid grid-cols-3 gap-2 mb-2.5">
              {BANNER_PRESET_IMAGES.map((preset) => (
                <button
                  key={preset.url}
                  type="button"
                  onClick={() => setBImageUrl(preset.url)}
                  className={`relative aspect-[16/9] rounded-lg overflow-hidden border cursor-pointer ${
                    bImageUrl === preset.url
                      ? 'border-brand ring-1 ring-brand'
                      : 'border-hairline opacity-80 hover:opacity-100'
                  }`}
                >
                  <BoutiqueImage
                    src={preset.url}
                    alt={preset.label}
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => bannerFileRef.current?.click()}
              className="w-full min-h-[46px] px-4 rounded-xl border border-dashed border-brand/45 bg-brand-soft/60 hover:bg-brand-soft text-sm font-semibold text-brand flex items-center justify-center gap-2 cursor-pointer"
            >
              <ImagePlus className="w-4 h-4" />
              <span>Upload Custom Photo</span>
            </button>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="banner-theme"
                className="block text-sm font-semibold text-ink mb-1.5"
              >
                Festive Theme
              </label>
              <select
                id="banner-theme"
                value={bTheme}
                onChange={(e) => setBTheme(e.target.value as FestiveTheme)}
                className="w-full min-h-[46px] px-3 rounded-xl border border-hairline bg-white text-sm text-ink cursor-pointer"
              >
                {FESTIVE_THEMES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label
                htmlFor="banner-target"
                className="block text-sm font-semibold text-ink mb-1.5"
              >
                Button Link
              </label>
              <select
                id="banner-target"
                value={bTarget}
                onChange={(e) => setBTarget(e.target.value as LinkTarget)}
                className="w-full min-h-[46px] px-3 rounded-xl border border-hairline bg-white text-sm text-ink cursor-pointer"
              >
                {LINK_TARGETS.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label
              htmlFor="banner-title"
              className="block text-sm font-semibold text-ink mb-1.5"
            >
              Headline
            </label>
            <input
              id="banner-title"
              type="text"
              value={bTitle}
              onChange={(e) => setBTitle(e.target.value)}
              placeholder="e.g. Festive Blush Silk Edit"
              className="w-full min-h-[48px] px-4 rounded-xl border border-hairline bg-white text-base text-ink focus-visible:outline-2 focus-visible:outline-brand"
            />
          </div>

          <div>
            <label
              htmlFor="banner-subtitle"
              className="block text-sm font-semibold text-ink mb-1.5"
            >
              Subtitle
            </label>
            <textarea
              id="banner-subtitle"
              rows={2}
              value={bSubtitle}
              onChange={(e) => setBSubtitle(e.target.value)}
              placeholder="Short description under the headline"
              className="w-full px-4 py-3 rounded-xl border border-hairline bg-white text-base sm:text-sm text-ink focus-visible:outline-2 focus-visible:outline-brand"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="banner-promo"
                className="block text-sm font-semibold text-ink mb-1.5"
              >
                Promo Code
              </label>
              <input
                id="banner-promo"
                type="text"
                value={bPromoCode}
                onChange={(e) => setBPromoCode(e.target.value.toUpperCase())}
                placeholder="ZERA15"
                className="w-full min-h-[48px] px-4 rounded-xl border border-hairline bg-white font-mono text-base uppercase text-ink"
              />
            </div>
            <div>
              <label
                htmlFor="banner-cta"
                className="block text-sm font-semibold text-ink mb-1.5"
              >
                Button Text
              </label>
              <input
                id="banner-cta"
                type="text"
                value={bCtaLabel}
                onChange={(e) => setBCtaLabel(e.target.value)}
                placeholder="Explore Edit"
                className="w-full min-h-[48px] px-4 rounded-xl border border-hairline bg-white text-base text-ink"
              />
            </div>
          </div>

          <div>
            <span className="block text-sm font-semibold text-ink mb-1.5">
              Text Alignment
            </span>
            <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-canvas-muted">
              {(['left', 'center'] as const).map((align) => (
                <button
                  key={align}
                  type="button"
                  onClick={() => setBAlign(align)}
                  className={`min-h-[42px] rounded-lg text-xs font-semibold capitalize cursor-pointer ${
                    bAlign === align ? 'bg-brand text-canvas' : 'text-ink-muted'
                  }`}
                >
                  {align}
                </button>
              ))}
            </div>
          </div>

          <ToggleSwitch
            checked={bActive}
            onChange={() => setBActive((v) => !v)}
            label="Active on Storefront"
          />

          {bError && (
            <p role="alert" className="text-xs font-medium text-[#991B1B]">
              {bError}
            </p>
          )}

          <button
            type="button"
            onClick={handleSaveBanner}
            className="w-full min-h-[50px] rounded-xl bg-brand hover:bg-brand-hover text-canvas text-sm font-semibold cursor-pointer"
          >
            {editingBannerId ? 'Save Banner Changes' : 'Create Banner'}
          </button>

          {editingBannerId && (
            <div className="pt-2 border-t border-hairline">
              {bConfirmDelete ? (
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs text-[#991B1B] font-medium">
                    Delete this banner?
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setBConfirmDelete(false)}
                      className="min-h-[40px] px-3 text-xs font-semibold text-ink-muted cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        deleteBanner(editingBannerId);
                        setBannerSheetOpen(false);
                      }}
                      className="min-h-[40px] px-3.5 rounded-lg bg-[#991B1B] text-white text-xs font-semibold cursor-pointer"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setBConfirmDelete(true)}
                  className="min-h-[44px] inline-flex items-center gap-1.5 text-xs font-semibold text-[#991B1B] hover:underline cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                  <span>Delete Banner</span>
                </button>
              )}
            </div>
          )}
        </div>
      </BottomSheet>

      {/* ADVERTISEMENT EDIT / ADD SHEET */}
      <BottomSheet
        open={adSheetOpen}
        onClose={() => setAdSheetOpen(false)}
        title={editingAdId ? 'Edit Advertisement' : 'New In-Store Advertisement'}
        subtitle="Displayed cleanly inside your customer homepage"
      >
        <div className="flex flex-col gap-4">
          <div>
            <span className="block text-sm font-semibold text-ink mb-2">
              Ad Image
            </span>
            <input
              ref={adFileRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => handleUpload(e.target.files?.[0], setAImage, adFileRef)}
            />
            <div className="relative aspect-[16/9] rounded-xl overflow-hidden border border-hairline bg-canvas-muted mb-2.5">
              <BoutiqueImage
                src={aImage}
                alt="Advertisement preview"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="grid grid-cols-3 gap-2 mb-2.5">
              {BANNER_PRESET_IMAGES.slice(0, 3).map((preset) => (
                <button
                  key={preset.url}
                  type="button"
                  onClick={() => setAImage(preset.url)}
                  className={`relative aspect-[16/9] rounded-lg overflow-hidden border cursor-pointer ${
                    aImage === preset.url
                      ? 'border-brand ring-1 ring-brand'
                      : 'border-hairline opacity-80 hover:opacity-100'
                  }`}
                >
                  <BoutiqueImage
                    src={preset.url}
                    alt={preset.label}
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => adFileRef.current?.click()}
              className="w-full min-h-[46px] px-4 rounded-xl border border-dashed border-brand/45 bg-brand-soft/60 hover:bg-brand-soft text-sm font-semibold text-brand flex items-center justify-center gap-2 cursor-pointer"
            >
              <ImagePlus className="w-4 h-4" />
              <span>Upload Ad Photo</span>
            </button>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="ad-placement"
                className="block text-sm font-semibold text-ink mb-1.5"
              >
                Placement
              </label>
              <select
                id="ad-placement"
                value={aPlacement}
                onChange={(e) => setAPlacement(e.target.value as AdPlacement)}
                className="w-full min-h-[46px] px-3 rounded-xl border border-hairline bg-white text-sm text-ink cursor-pointer"
              >
                <option value="mid-catalog">Mid-Catalog</option>
                <option value="above-footer">Above Footer</option>
              </select>
            </div>
            <div>
              <label
                htmlFor="ad-target"
                className="block text-sm font-semibold text-ink mb-1.5"
              >
                Button Link
              </label>
              <select
                id="ad-target"
                value={aTarget}
                onChange={(e) => setATarget(e.target.value as LinkTarget)}
                className="w-full min-h-[46px] px-3 rounded-xl border border-hairline bg-white text-sm text-ink cursor-pointer"
              >
                {LINK_TARGETS.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="ad-kicker" className="block text-sm font-semibold text-ink mb-1.5">
              Small Label Above Title
            </label>
            <input
              id="ad-kicker"
              type="text"
              value={aKicker}
              onChange={(e) => setAKicker(e.target.value)}
              placeholder="Complimentary Offer"
              className="w-full min-h-[46px] px-4 rounded-xl border border-hairline bg-white text-base text-ink"
            />
          </div>

          <div>
            <label htmlFor="ad-title" className="block text-sm font-semibold text-ink mb-1.5">
              Ad Headline
            </label>
            <input
              id="ad-title"
              type="text"
              value={aTitle}
              onChange={(e) => setATitle(e.target.value)}
              placeholder="e.g. Free Gift Wrapping on Festive Orders"
              className="w-full min-h-[48px] px-4 rounded-xl border border-hairline bg-white text-base text-ink"
            />
          </div>

          <div>
            <label htmlFor="ad-desc" className="block text-sm font-semibold text-ink mb-1.5">
              Offer Details
            </label>
            <textarea
              id="ad-desc"
              rows={2}
              value={aDesc}
              onChange={(e) => setADesc(e.target.value)}
              placeholder="Short details for shoppers"
              className="w-full px-4 py-3 rounded-xl border border-hairline bg-white text-base sm:text-sm text-ink"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="ad-promo" className="block text-sm font-semibold text-ink mb-1.5">
                Promo Code
              </label>
              <input
                id="ad-promo"
                type="text"
                value={aPromo}
                onChange={(e) => setAPromo(e.target.value.toUpperCase())}
                placeholder="ZERAGIFT"
                className="w-full min-h-[48px] px-4 rounded-xl border border-hairline bg-white font-mono text-base uppercase text-ink"
              />
            </div>
            <div>
              <label htmlFor="ad-cta" className="block text-sm font-semibold text-ink mb-1.5">
                Button Text
              </label>
              <input
                id="ad-cta"
                type="text"
                value={aCta}
                onChange={(e) => setACta(e.target.value)}
                placeholder="Shop Now"
                className="w-full min-h-[48px] px-4 rounded-xl border border-hairline bg-white text-base text-ink"
              />
            </div>
          </div>

          <ToggleSwitch
            checked={aActive}
            onChange={() => setAActive((v) => !v)}
            label="Show on Storefront"
          />

          {aError && (
            <p role="alert" className="text-xs font-medium text-[#991B1B]">
              {aError}
            </p>
          )}

          <button
            type="button"
            onClick={handleSaveAd}
            className="w-full min-h-[50px] rounded-xl bg-brand hover:bg-brand-hover text-canvas text-sm font-semibold cursor-pointer"
          >
            {editingAdId ? 'Save Advertisement' : 'Create Advertisement'}
          </button>

          {editingAdId && (
            <div className="pt-2 border-t border-hairline">
              {aConfirmDelete ? (
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs text-[#991B1B] font-medium">
                    Remove this ad?
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setAConfirmDelete(false)}
                      className="min-h-[40px] px-3 text-xs font-semibold text-ink-muted cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        deleteAd(editingAdId);
                        setAdSheetOpen(false);
                      }}
                      className="min-h-[40px] px-3.5 rounded-lg bg-[#991B1B] text-white text-xs font-semibold cursor-pointer"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setAConfirmDelete(true)}
                  className="min-h-[44px] inline-flex items-center gap-1.5 text-xs font-semibold text-[#991B1B] hover:underline cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                  <span>Delete Advertisement</span>
                </button>
              )}
            </div>
          )}
        </div>
      </BottomSheet>
    </div>
  );
}
