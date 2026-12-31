import { useMemo, useRef, useState } from 'react';
import {
  CalendarClock,
  Check,
  Copy,
  Eye,
  Instagram,
  MessageCircle,
  Trash2,
  Users,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { DEFAULT_BROADCAST_TEMPLATE } from '../data/mockData';
import {
  BroadcastScheduleMode,
  BroadcastTarget,
  InstagramTone,
  Product,
  ScheduledBroadcast,
} from '../types/boutique';
import { formatINR, getDiscountPercent } from '../utils/format';
import { BoutiqueImage } from '../components/BoutiqueImage';
import { BottomSheet } from '../components/ui/BottomSheet';
import { ToggleSwitch } from '../components/ui/ToggleSwitch';

const TEMPLATE_VARIABLES = ['{product_name}', '{price}', '{link}'] as const;
const TARGET_OPTIONS: BroadcastTarget[] = ['WhatsApp Channel', 'VIP Customer Group'];
const SCHEDULE_OPTIONS: BroadcastScheduleMode[] = ['Daily at 10:00 AM', 'On New Arrival'];
const TONE_OPTIONS: InstagramTone[] = ['Festive', 'Casual', 'Flash Sale'];

function getEffectivePrice(product: Product): number {
  return product.discountPrice && product.discountPrice < product.price
    ? product.discountPrice
    : product.price;
}

function getProductUrl(productId: string): string {
  if (typeof window !== 'undefined') {
    return `${window.location.origin}/product/${productId}`;
  }
  return `https://zeracollections.in/product/${productId}`;
}

function renderBroadcastMessage(template: string, selectedProducts: Product[]): string {
  if (selectedProducts.length === 0) return template;

  return selectedProducts
    .map((product) => {
      const price = formatINR(getEffectivePrice(product));
      const link = getProductUrl(product.id);
      return template
        .replaceAll('{product_name}', product.title)
        .replaceAll('{price}', price)
        .replaceAll('{link}', link);
    })
    .join('\n\n──────────\n\n');
}

function buildInstagramCaptionByTone(product: Product, tone: InstagramTone): string {
  const hasDiscount =
    product.discountPrice !== undefined && product.discountPrice < product.price;
  const effectivePrice = getEffectivePrice(product);
  const discountPct = hasDiscount
    ? getDiscountPercent(product.price, product.discountPrice)
    : 0;
  const sizeText = product.sizes.join(', ');
  const fabricText = product.fabric ? `${product.fabric}. ` : '';

  const categoryTags: Record<Product['category'], string> = {
    Sarees: '#HandloomSarees #SilkSaree #KeralaSaree #ZeraSarees',
    Maxis: '#FestiveMaxi #BoutiqueGown #EthnicElegance #ZeraMaxis',
    Tops: '#FestiveTops #ContemporaryEthnic #BoutiqueStyle #ZeraTops',
  };

  if (tone === 'Festive') {
    return [
      `Celebrate timeless grace with the ${product.title}.`,
      ``,
      `${fabricText}Curated at our Meppayur boutique for Onam mornings, Eid gatherings, and intimate celebrations.`,
      `Price: ${
        hasDiscount
          ? `${formatINR(effectivePrice)} (MRP ${formatINR(product.price)} · ${discountPct}% off)`
          : formatINR(effectivePrice)
      }`,
      `Available sizes: ${sizeText}`,
      ``,
      `Order directly on WhatsApp — link in bio.`,
      ``,
      `#ZeraCollections #MeppayurBoutique #KeralaFashion ${categoryTags[product.category]}`,
    ].join('\n');
  }

  if (tone === 'Flash Sale') {
    const dealLine = hasDiscount
      ? `Flash Offer: ${formatINR(effectivePrice)} only (was ${formatINR(product.price)} — Save ${discountPct}%).`
      : `Limited Boutique Drop: ${formatINR(effectivePrice)} only while stock lasts.`;

    return [
      `Quick Drop Alert — ${product.title}.`,
      ``,
      dealLine,
      `${product.stock <= 4 ? `Only ${product.stock} pieces left in studio.` : 'Ready to dispatch from Meppayur today.'}`,
      `Sizes: ${sizeText}`,
      ``,
      `DM or tap WhatsApp in bio right now to reserve before it sells out.`,
      ``,
      `#ZeraFlashSale #ZeraCollections #LimitedStock #MeppayurShopping ${categoryTags[product.category]}`,
    ].join('\n');
  }

  return [
    `Easy, effortless dressing with the ${product.title}.`,
    ``,
    `${fabricText}Comfortable enough for a full day out, refined enough for evening tea with family.`,
    `${formatINR(effectivePrice)} · Sizes: ${sizeText}`,
    ``,
    `Tap the link in bio or visit us on Main Road, Meppayur.`,
    ``,
    `#ZeraCollections #EverydayElegance #MeppayurStyle #KozhikodeBoutique ${categoryTags[product.category]}`,
  ].join('\n');
}

export function MarketingPage() {
  const {
    products,
    broadcasts,
    marketingSettings,
    addBroadcast,
    toggleBroadcastActive,
    deleteBroadcast,
    updateMarketingSettings,
    pushToast,
  } = useStore();

  // Broadcast Scheduler state
  const [selectedIds, setSelectedIds] = useState<string[]>(() =>
    products.slice(0, 2).map((p) => p.id),
  );
  const [template, setTemplate] = useState(DEFAULT_BROADCAST_TEMPLATE);
  const [target, setTarget] = useState<BroadcastTarget>('WhatsApp Channel');
  const [schedule, setSchedule] = useState<BroadcastScheduleMode>('Daily at 10:00 AM');
  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewBroadcast, setPreviewBroadcast] = useState<ScheduledBroadcast | null>(null);
  const [copiedBroadcast, setCopiedBroadcast] = useState(false);
  const templateRef = useRef<HTMLTextAreaElement | null>(null);

  // Instagram Generator state
  const [igProductId, setIgProductId] = useState<string>(() => products[0]?.id ?? '');
  const [igTone, setIgTone] = useState<InstagramTone>('Festive');
  const [copiedIg, setCopiedIg] = useState(false);

  // Digital Marketing Settings state
  const [metaPixelId, setMetaPixelId] = useState(marketingSettings.metaPixelId);
  const [ga4Id, setGa4Id] = useState(marketingSettings.ga4Id);
  const [seoTitle, setSeoTitle] = useState(marketingSettings.seoTitle);
  const [seoDescription, setSeoDescription] = useState(marketingSettings.seoDescription);
  const [settingsSaved, setSettingsSaved] = useState(false);

  const selectedProducts = useMemo(
    () => products.filter((item) => selectedIds.includes(item.id)),
    [products, selectedIds],
  );

  const renderedPreview = useMemo(() => {
    if (previewBroadcast) {
      const bcProducts = products.filter((item) =>
        previewBroadcast.productIds.includes(item.id),
      );
      return renderBroadcastMessage(previewBroadcast.template, bcProducts);
    }
    return renderBroadcastMessage(template, selectedProducts);
  }, [previewBroadcast, products, template, selectedProducts]);

  const igProduct = useMemo(
    () => products.find((item) => item.id === igProductId) ?? products[0],
    [products, igProductId],
  );

  const igCaption = useMemo(
    () => (igProduct ? buildInstagramCaptionByTone(igProduct, igTone) : ''),
    [igProduct, igTone],
  );

  const toggleProductSelect = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const insertVariable = (variable: string) => {
    const el = templateRef.current;
    if (!el) {
      setTemplate((prev) => `${prev}${prev.endsWith(' ') || prev.length === 0 ? '' : ' '}${variable}`);
      return;
    }
    const start = el.selectionStart ?? template.length;
    const end = el.selectionEnd ?? template.length;
    const next = template.slice(0, start) + variable + template.slice(end);
    setTemplate(next);
    window.setTimeout(() => {
      el.focus();
      const cursor = start + variable.length;
      el.setSelectionRange(cursor, cursor);
    }, 0);
  };

  const copyToClipboard = async (text: string, onSuccess: () => void, toastMsg: string) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }
    onSuccess();
    pushToast(toastMsg);
  };

  const handleOpenDraftPreview = () => {
    if (selectedProducts.length === 0) {
      pushToast('Select at least one product for your broadcast.', 'warning');
      return;
    }
    setPreviewBroadcast(null);
    setCopiedBroadcast(false);
    setPreviewOpen(true);
  };

  const handleScheduleBroadcast = () => {
    if (selectedProducts.length === 0) {
      pushToast('Select at least one product before scheduling.', 'warning');
      return;
    }
    if (!template.trim()) {
      pushToast('Enter a message template first.', 'warning');
      return;
    }
    addBroadcast({
      productIds: selectedIds,
      template: template.trim(),
      target,
      schedule,
      active: true,
    });
    setPreviewOpen(false);
  };

  const handleSaveSettings = (event: React.FormEvent) => {
    event.preventDefault();
    updateMarketingSettings({
      metaPixelId: metaPixelId.trim(),
      ga4Id: ga4Id.trim().toUpperCase(),
      seoTitle: seoTitle.trim(),
      seoDescription: seoDescription.trim(),
    });
    setSettingsSaved(true);
    window.setTimeout(() => setSettingsSaved(false), 2400);
  };

  return (
    <div className="flex flex-col gap-6 lg:gap-8">
      {/* Intro */}
      <section>
        <p className="text-xs font-medium text-accent-deep mb-1">
          Reach &amp; Retention · Meppayur Studio
        </p>
        <h2 className="font-display text-3xl lg:text-4xl font-semibold text-ink leading-tight text-balance">
          WhatsApp broadcasts, social captions, and tracking
        </h2>
      </section>

      {/* 1. WhatsApp Broadcast Scheduler */}
      <section className="rounded-2xl bg-white border border-hairline overflow-hidden">
        <div className="px-4 sm:px-6 py-4 border-b border-hairline flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <MessageCircle className="w-5 h-5 text-brand shrink-0" />
            <div>
              <h3 className="text-base font-semibold text-ink">
                WhatsApp Broadcast Scheduler
              </h3>
              <p className="text-xs text-ink-muted">
                Select pieces, craft your message template, and queue your drop
              </p>
            </div>
          </div>
          <span className="text-xs font-mono tabular-nums text-brand font-semibold">
            {selectedIds.length} selected
          </span>
        </div>

        <div className="p-4 sm:p-6 flex flex-col gap-6">
          {/* Visual Product Grid */}
          <div>
            <div className="flex items-center justify-between gap-3 mb-3">
              <span className="text-sm font-semibold text-ink">
                1. Choose Products
              </span>
              <div className="flex items-center gap-3 text-xs font-semibold">
                <button
                  type="button"
                  onClick={() => setSelectedIds(products.map((p) => p.id))}
                  className="text-brand hover:underline min-h-[36px] cursor-pointer"
                >
                  Select all
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedIds([])}
                  className="text-ink-muted hover:text-ink min-h-[36px] cursor-pointer"
                >
                  Clear
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2.5 sm:gap-3">
              {products.map((product) => {
                const selected = selectedIds.includes(product.id);
                return (
                  <button
                    key={product.id}
                    type="button"
                    onClick={() => toggleProductSelect(product.id)}
                    aria-pressed={selected}
                    className={`group text-left rounded-xl overflow-hidden border transition-all flex flex-col cursor-pointer ${
                      selected
                        ? 'border-brand ring-1 ring-brand bg-brand-soft/45'
                        : 'border-hairline bg-canvas hover:border-brand/45'
                    }`}
                  >
                    <div className="relative aspect-[4/3] w-full bg-canvas-muted overflow-hidden">
                      <BoutiqueImage
                        src={product.images[0]}
                        alt={product.title}
                        fallbackLabel={product.category}
                        className="w-full h-full object-cover"
                      />
                      <span
                        className={`absolute top-2 right-2 w-6 h-6 rounded-full flex items-center justify-center border transition-colors ${
                          selected
                            ? 'bg-brand border-brand text-canvas'
                            : 'bg-white/88 border-hairline text-transparent'
                        }`}
                        aria-hidden="true"
                      >
                        <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                      </span>
                    </div>
                    <div className="p-2.5 min-w-0">
                      <p className="text-xs font-semibold text-ink truncate">
                        {product.title}
                      </p>
                      <p className="text-xs font-mono tabular-nums text-ink-muted mt-0.5">
                        {formatINR(getEffectivePrice(product))}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Template + Target + Schedule Split */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            <div className="lg:col-span-7 flex flex-col gap-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label
                  htmlFor="broadcast-template"
                  className="text-sm font-semibold text-ink"
                >
                  2. Message Template
                </label>
                <div className="flex flex-wrap items-center gap-1.5">
                  {TEMPLATE_VARIABLES.map((token) => (
                    <button
                      key={token}
                      type="button"
                      onClick={() => insertVariable(token)}
                      className="min-h-[34px] px-2.5 rounded-lg border border-hairline bg-canvas hover:bg-brand-soft hover:border-brand/40 font-mono text-[11px] font-medium text-brand cursor-pointer"
                    >
                      + {token}
                    </button>
                  ))}
                </div>
              </div>
              <textarea
                ref={templateRef}
                id="broadcast-template"
                rows={7}
                value={template}
                onChange={(e) => setTemplate(e.target.value)}
                className="w-full p-4 rounded-xl border border-hairline bg-canvas text-sm leading-relaxed text-ink focus-visible:outline-2 focus-visible:outline-brand"
              />
            </div>

            <div className="lg:col-span-5 flex flex-col gap-4">
              {/* Target Selector */}
              <div>
                <span className="flex items-center gap-1.5 text-sm font-semibold text-ink mb-2">
                  <Users className="w-4 h-4 text-brand" aria-hidden="true" />
                  3. Audience Target
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2">
                  {TARGET_OPTIONS.map((option) => {
                    const active = target === option;
                    return (
                      <button
                        key={option}
                        type="button"
                        onClick={() => setTarget(option)}
                        aria-pressed={active}
                        className={`min-h-[48px] px-4 rounded-xl border text-sm font-semibold text-left flex items-center justify-between transition-colors cursor-pointer ${
                          active
                            ? 'bg-brand border-brand text-canvas'
                            : 'bg-canvas border-hairline text-ink hover:border-brand/45'
                        }`}
                      >
                        <span>{option}</span>
                        <span
                          className={`text-[11px] font-mono ${
                            active ? 'text-accent' : 'text-ink-muted'
                          }`}
                        >
                          {option === 'WhatsApp Channel' ? '1.2k' : '380 VIPs'}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Schedule Picker */}
              <div>
                <span className="flex items-center gap-1.5 text-sm font-semibold text-ink mb-2">
                  <CalendarClock className="w-4 h-4 text-brand" aria-hidden="true" />
                  4. Schedule
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2">
                  {SCHEDULE_OPTIONS.map((option) => {
                    const active = schedule === option;
                    return (
                      <button
                        key={option}
                        type="button"
                        onClick={() => setSchedule(option)}
                        aria-pressed={active}
                        className={`min-h-[46px] px-4 rounded-xl border text-sm font-semibold text-left transition-colors cursor-pointer ${
                          active
                            ? 'bg-brand-soft border-brand text-brand'
                            : 'bg-canvas border-hairline text-ink hover:border-brand/45'
                        }`}
                      >
                        {option}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          {/* Primary Actions */}
          <div className="flex flex-col sm:flex-row gap-3 pt-1">
            <button
              type="button"
              onClick={handleOpenDraftPreview}
              className="flex-1 min-h-[50px] px-5 rounded-xl border border-brand bg-white hover:bg-brand-soft text-brand text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <Eye className="w-4 h-4" />
              <span>Preview &amp; Copy Message</span>
            </button>
            <button
              type="button"
              onClick={handleScheduleBroadcast}
              className="flex-1 min-h-[50px] px-5 rounded-xl bg-brand hover:bg-brand-hover text-canvas text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <CalendarClock className="w-4 h-4 text-accent" />
              <span>Schedule Broadcast</span>
            </button>
          </div>

          {/* Upcoming Scheduled Broadcasts */}
          <div className="pt-5 border-t border-hairline">
            <h4 className="text-sm font-semibold text-ink mb-3">
              Upcoming Scheduled Broadcasts ({broadcasts.length})
            </h4>

            {broadcasts.length === 0 ? (
              <p className="text-sm text-ink-muted py-4">
                No scheduled broadcasts yet. Select products above and schedule your first drop.
              </p>
            ) : (
              <div className="divide-y divide-hairline border-t border-b border-hairline">
                {broadcasts.map((bc) => (
                  <div
                    key={bc.id}
                    className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                        <span className="text-sm font-semibold text-ink">
                          {bc.target}
                        </span>
                        <span className="text-accent" aria-hidden="true">
                          ·
                        </span>
                        <span className="text-xs text-brand font-medium">
                          {bc.schedule}
                        </span>
                      </div>
                      <p className="text-xs text-ink-muted mt-0.5">
                        {bc.productIds.length} product{bc.productIds.length === 1 ? '' : 's'} ·{' '}
                        {bc.active ? bc.nextRunLabel : 'Paused'} · Added {bc.createdAt}
                      </p>
                    </div>

                    <div className="flex items-center justify-between sm:justify-end gap-2 shrink-0">
                      <ToggleSwitch
                        compact
                        checked={bc.active}
                        onChange={() => toggleBroadcastActive(bc.id)}
                        label={`Toggle broadcast for ${bc.target}`}
                      />
                      <button
                        type="button"
                        onClick={() => {
                          setPreviewBroadcast(bc);
                          setCopiedBroadcast(false);
                          setPreviewOpen(true);
                        }}
                        className="min-h-[42px] px-3 rounded-xl border border-hairline bg-canvas hover:border-brand/45 text-xs font-semibold text-ink inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5 text-brand" />
                        <span>Preview</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteBroadcast(bc.id)}
                        aria-label="Delete scheduled broadcast"
                        className="min-h-[42px] min-w-[42px] rounded-xl border border-hairline bg-white hover:border-[#991B1B]/40 text-ink-muted hover:text-[#991B1B] flex items-center justify-center cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Bottom 2-Column Split: Instagram Generator + Digital Marketing Settings */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* 2. Instagram Caption & Hashtag Generator */}
        <section className="lg:col-span-6 rounded-2xl bg-white border border-hairline overflow-hidden">
          <div className="px-4 sm:px-6 py-4 border-b border-hairline flex items-center gap-2.5">
            <Instagram className="w-5 h-5 text-brand shrink-0" />
            <div>
              <h3 className="text-base font-semibold text-ink">
                Instagram Caption &amp; Hashtag Generator
              </h3>
              <p className="text-xs text-ink-muted">
                Switch tone for ready-to-post boutique reels and carousels
              </p>
            </div>
          </div>

          <div className="p-4 sm:p-6 flex flex-col gap-4">
            <div className="flex items-center gap-3">
              {igProduct && (
                <div className="w-12 h-14 rounded-lg overflow-hidden bg-canvas-muted border border-hairline shrink-0">
                  <BoutiqueImage
                    src={igProduct.images[0]}
                    alt={igProduct.title}
                    className="w-full h-full object-cover"
                  />
                </div>
              )}
              <div className="flex-1 min-w-0">
                <label
                  htmlFor="ig-product-select"
                  className="block text-xs font-semibold text-ink-muted mb-1"
                >
                  Select Product
                </label>
                <select
                  id="ig-product-select"
                  value={igProduct?.id ?? ''}
                  onChange={(e) => {
                    setIgProductId(e.target.value);
                    setCopiedIg(false);
                  }}
                  className="w-full min-h-[46px] px-3.5 rounded-xl border border-hairline bg-canvas text-sm font-medium text-ink focus-visible:outline-2 focus-visible:outline-brand cursor-pointer"
                >
                  {products.map((product) => (
                    <option key={product.id} value={product.id}>
                      {product.title} — {formatINR(getEffectivePrice(product))}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <span className="block text-xs font-semibold text-ink-muted mb-2">
                Caption Tone
              </span>
              <div
                className="grid grid-cols-3 gap-2 p-1 rounded-xl bg-canvas-muted"
                role="tablist"
                aria-label="Instagram caption tone"
              >
                {TONE_OPTIONS.map((tone) => (
                  <button
                    key={tone}
                    type="button"
                    role="tab"
                    aria-selected={igTone === tone}
                    onClick={() => {
                      setIgTone(tone);
                      setCopiedIg(false);
                    }}
                    className={`min-h-[42px] px-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                      igTone === tone
                        ? 'bg-brand text-canvas'
                        : 'text-ink-muted hover:text-ink'
                    }`}
                  >
                    {tone}
                  </button>
                ))}
              </div>
            </div>

            <div className="rounded-xl bg-canvas border border-hairline p-4">
              <pre className="whitespace-pre-wrap break-words font-sans text-sm leading-relaxed text-ink">
                {igCaption}
              </pre>
            </div>

            <button
              type="button"
              onClick={() =>
                copyToClipboard(
                  igCaption,
                  () => {
                    setCopiedIg(true);
                    window.setTimeout(() => setCopiedIg(false), 2000);
                  },
                  `${igTone} Instagram caption copied.`,
                )
              }
              className="w-full min-h-[50px] px-5 rounded-xl bg-brand hover:bg-brand-hover text-canvas text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              {copiedIg ? (
                <>
                  <Check className="w-4 h-4 text-accent" />
                  <span>Caption Copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4 text-accent" />
                  <span>Copy {igTone} Caption</span>
                </>
              )}
            </button>
          </div>
        </section>

        {/* 3. Digital Marketing Settings Card */}
        <section className="lg:col-span-6 rounded-2xl bg-white border border-hairline overflow-hidden">
          <div className="px-4 sm:px-6 py-4 border-b border-hairline flex items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-semibold text-ink">
                Digital Marketing Settings
              </h3>
              <p className="text-xs text-ink-muted">
                Tracking IDs and default link preview metadata (mock state)
              </p>
            </div>
            {marketingSettings.updatedAt && (
              <span className="text-[11px] text-ink-muted whitespace-nowrap hidden sm:inline">
                {marketingSettings.updatedAt}
              </span>
            )}
          </div>

          <form onSubmit={handleSaveSettings} className="p-4 sm:p-6 flex flex-col gap-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="meta-pixel-id"
                  className="block text-sm font-semibold text-ink mb-1.5"
                >
                  Meta Pixel ID
                </label>
                <input
                  id="meta-pixel-id"
                  type="text"
                  value={metaPixelId}
                  onChange={(e) => setMetaPixelId(e.target.value)}
                  placeholder="148290345721608"
                  className="w-full min-h-[48px] px-4 rounded-xl border border-hairline bg-canvas font-mono text-sm text-ink placeholder:text-[#8A918C] focus-visible:outline-2 focus-visible:outline-brand"
                />
              </div>

              <div>
                <label
                  htmlFor="ga4-id"
                  className="block text-sm font-semibold text-ink mb-1.5"
                >
                  Google Analytics 4 ID
                </label>
                <input
                  id="ga4-id"
                  type="text"
                  value={ga4Id}
                  onChange={(e) => setGa4Id(e.target.value)}
                  placeholder="G-XXXXXXXXXX"
                  className="w-full min-h-[48px] px-4 rounded-xl border border-hairline bg-canvas font-mono text-sm uppercase text-ink placeholder:text-[#8A918C] focus-visible:outline-2 focus-visible:outline-brand"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <label
                  htmlFor="seo-title"
                  className="text-sm font-semibold text-ink"
                >
                  Default SEO Share Title
                </label>
                <span className="text-xs font-mono tabular-nums text-ink-muted">
                  {seoTitle.length}/60
                </span>
              </div>
              <input
                id="seo-title"
                type="text"
                value={seoTitle}
                onChange={(e) => setSeoTitle(e.target.value)}
                placeholder="Zera Collections — Women’s Boutique in Meppayur, Kerala"
                className="w-full min-h-[48px] px-4 rounded-xl border border-hairline bg-canvas text-sm text-ink placeholder:text-[#8A918C] focus-visible:outline-2 focus-visible:outline-brand"
              />
            </div>

            <div>
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <label
                  htmlFor="seo-description"
                  className="text-sm font-semibold text-ink"
                >
                  Default SEO Share Description
                </label>
                <span className="text-xs font-mono tabular-nums text-ink-muted">
                  {seoDescription.length}/160
                </span>
              </div>
              <textarea
                id="seo-description"
                rows={3}
                value={seoDescription}
                onChange={(e) => setSeoDescription(e.target.value)}
                placeholder="Short summary shown when sharing your store link on WhatsApp or search engines"
                className="w-full p-3.5 rounded-xl border border-hairline bg-canvas text-sm leading-relaxed text-ink placeholder:text-[#8A918C] focus-visible:outline-2 focus-visible:outline-brand"
              />
            </div>

            {/* Quiet Link Preview */}
            <div className="rounded-xl bg-canvas border border-hairline p-3.5">
              <p className="text-[11px] font-mono text-ink-muted mb-1">
                zeracollections.in
              </p>
              <p className="text-sm font-semibold text-brand leading-snug">
                {seoTitle || 'Zera Collections — Meppayur, Kerala'}
              </p>
              <p className="text-xs text-ink-muted mt-1 leading-relaxed line-clamp-2">
                {seoDescription || 'Ladies tops, handloom sarees, and festive maxis.'}
              </p>
            </div>

            <button
              type="submit"
              className="w-full min-h-[50px] px-5 rounded-xl bg-brand hover:bg-brand-hover text-canvas text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              {settingsSaved ? (
                <>
                  <Check className="w-4 h-4 text-accent" />
                  <span>Settings Saved</span>
                </>
              ) : (
                <span>Save Settings</span>
              )}
            </button>
          </form>
        </section>
      </div>

      {/* Preview & Copy Broadcast Sheet */}
      <BottomSheet
        open={previewOpen}
        onClose={() => setPreviewOpen(false)}
        title="Broadcast Message Preview"
        subtitle={
          previewBroadcast
            ? `${previewBroadcast.target} · ${previewBroadcast.schedule}`
            : `${target} · ${schedule} · ${selectedProducts.length} product(s)`
        }
      >
        <div className="flex flex-col gap-4">
          <div className="rounded-xl bg-white border border-hairline p-4 max-h-72 overflow-y-auto">
            <pre className="whitespace-pre-wrap break-words font-sans text-sm leading-relaxed text-ink">
              {renderedPreview}
            </pre>
          </div>

          <button
            type="button"
            onClick={() =>
              copyToClipboard(
                renderedPreview,
                () => {
                  setCopiedBroadcast(true);
                  window.setTimeout(() => setCopiedBroadcast(false), 2000);
                },
                'Broadcast message copied to clipboard.',
              )
            }
            className="w-full min-h-[50px] px-5 rounded-xl border border-brand bg-white hover:bg-brand-soft text-brand text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            {copiedBroadcast ? (
              <>
                <Check className="w-4 h-4" />
                <span>Copied Message</span>
              </>
            ) : (
              <>
                <Copy className="w-4 h-4" />
                <span>Copy Message</span>
              </>
            )}
          </button>

          {!previewBroadcast && (
            <button
              type="button"
              onClick={handleScheduleBroadcast}
              className="w-full min-h-[50px] px-5 rounded-xl bg-brand hover:bg-brand-hover text-canvas text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <CalendarClock className="w-4 h-4 text-accent" />
              <span>Schedule This Broadcast</span>
            </button>
          )}
        </div>
      </BottomSheet>
    </div>
  );
}
