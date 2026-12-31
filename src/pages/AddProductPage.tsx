import React, { useMemo, useRef, useState } from 'react';
import { useNavigate } from '@tanstack/react-router';
import {
  Camera,
  Check,
  Copy,
  ImagePlus,
  Minus,
  Plus,
  Star,
  Trash2,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { BOUTIQUE_IMAGES } from '../data/mockData';
import { Category, SizeOption } from '../types/boutique';
import {
  compressImageToDataUrl,
  generateProductCaption,
  getDiscountPercent,
} from '../utils/format';
import { BoutiqueImage } from '../components/BoutiqueImage';
import { ToggleSwitch } from '../components/ui/ToggleSwitch';

const CATEGORIES: Category[] = ['Tops', 'Sarees', 'Maxis'];
const SIZES: SizeOption[] = ['XS', 'S', 'M', 'L', 'XL', 'XXL', 'Free Size'];

export function AddProductPage() {
  const { addProduct, pushToast } = useStore();
  const navigate = useNavigate();

  const cameraInputRef = useRef<HTMLInputElement | null>(null);
  const galleryInputRef = useRef<HTMLInputElement | null>(null);

  const [images, setImages] = useState<string[]>([]);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<Category>('Sarees');
  const [price, setPrice] = useState('');
  const [discountPrice, setDiscountPrice] = useState('');
  const [sizes, setSizes] = useState<SizeOption[]>(['Free Size']);
  const [stock, setStock] = useState(5);
  const [isNewArrival, setIsNewArrival] = useState(true);
  const [isFeatured, setIsFeatured] = useState(false);

  const [captionPlatform, setCaptionPlatform] = useState<'whatsapp' | 'instagram'>('whatsapp');
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [lastSavedTitle, setLastSavedTitle] = useState<string | null>(null);

  const numericPrice = Number(price) || 0;
  const numericDiscount = discountPrice.trim() ? Number(discountPrice) : undefined;
  const discountPct = getDiscountPercent(numericPrice, numericDiscount);

  const caption = useMemo(
    () =>
      generateProductCaption({
        title,
        category,
        price: numericPrice,
        discountPrice: numericDiscount,
        sizes,
        isNewArrival,
        isFeatured,
        platform: captionPlatform,
      }),
    [title, category, numericPrice, numericDiscount, sizes, isNewArrival, isFeatured, captionPlatform],
  );

  const handleCategoryChange = (next: Category) => {
    setCategory(next);
    if (next === 'Sarees' && !sizes.includes('Free Size')) {
      setSizes(['Free Size']);
    } else if (next !== 'Sarees' && sizes.length === 1 && sizes[0] === 'Free Size') {
      setSizes(['S', 'M', 'L']);
    }
  };

  const toggleSize = (size: SizeOption) => {
    setSizes((prev) =>
      prev.includes(size) ? prev.filter((item) => item !== size) : [...prev, size],
    );
  };

  const handleFilesSelected = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    setUploading(true);
    try {
      const files = Array.from(fileList).slice(0, 6 - images.length);
      const encoded = await Promise.all(files.map((file) => compressImageToDataUrl(file)));
      setImages((prev) => [...prev, ...encoded].slice(0, 6));
      pushToast(`${encoded.length} photo${encoded.length > 1 ? 's' : ''} added.`);
    } catch {
      pushToast('Could not read one or more photos.', 'warning');
    } finally {
      setUploading(false);
      if (cameraInputRef.current) cameraInputRef.current.value = '';
      if (galleryInputRef.current) galleryInputRef.current.value = '';
    }
  };

  const handleAddSamplePhoto = () => {
    const sampleMap: Record<Category, string> = {
      Sarees: BOUTIQUE_IMAGES.sareeEmerald,
      Maxis: BOUTIQUE_IMAGES.maxiForest,
      Tops: BOUTIQUE_IMAGES.topEmerald,
    };
    const nextSample = sampleMap[category];
    if (!images.includes(nextSample)) {
      setImages((prev) => [nextSample, ...prev].slice(0, 6));
      pushToast('Sample studio photo added for preview.', 'info');
    }
  };

  const moveImageToCover = (index: number) => {
    setImages((prev) => {
      if (index === 0) return prev;
      const target = prev[index];
      const rest = prev.filter((_, i) => i !== index);
      return [target, ...rest];
    });
  };

  const removeImage = (index: number) => {
    setImages((prev) => prev.filter((_, i) => i !== index));
  };

  const handleCopyCaption = async () => {
    try {
      await navigator.clipboard.writeText(caption);
      setCopied(true);
      pushToast(`${captionPlatform === 'whatsapp' ? 'WhatsApp' : 'Instagram'} caption copied.`);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = caption;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopied(true);
      pushToast('Caption copied.');
      window.setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!title.trim()) {
      setError('Please enter a product title.');
      return;
    }
    if (numericPrice <= 0) {
      setError('Please enter a valid selling price.');
      return;
    }
    if (numericDiscount !== undefined && numericDiscount >= numericPrice) {
      setError('Discount price must be lower than the regular price.');
      return;
    }
    if (sizes.length === 0) {
      setError('Select at least one available size.');
      return;
    }

    setError(null);
    const fallbackByCategory: Record<Category, string> = {
      Sarees: BOUTIQUE_IMAGES.sareeIvory,
      Maxis: BOUTIQUE_IMAGES.maxiForest,
      Tops: BOUTIQUE_IMAGES.topGold,
    };

    const created = addProduct({
      title: title.trim(),
      category,
      price: numericPrice,
      discountPrice: numericDiscount && numericDiscount > 0 ? numericDiscount : undefined,
      sizes,
      stock,
      isNewArrival,
      isFeatured,
      images: images.length > 0 ? images : [fallbackByCategory[category]],
    });

    setLastSavedTitle(created.title);
    setTitle('');
    setPrice('');
    setDiscountPrice('');
    setStock(5);
    setImages([]);
    setIsNewArrival(true);
    setIsFeatured(false);
  };

  return (
    <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left Main Form Column */}
      <div className="lg:col-span-7 flex flex-col gap-5">
        {lastSavedTitle && (
          <div className="rounded-2xl bg-brand-soft border border-brand/20 px-4 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <p className="text-sm font-medium text-brand">
              Saved &ldquo;{lastSavedTitle}&rdquo; to your catalog.
            </p>
            <button
              type="button"
              onClick={() => navigate({ to: '/admin/products' })}
              className="min-h-[40px] px-4 rounded-xl bg-brand text-canvas text-xs font-semibold whitespace-nowrap self-start sm:self-auto cursor-pointer"
            >
              View Inventory
            </button>
          </div>
        )}

        {/* Prominent Camera / Photo Upload Zone */}
        <section className="rounded-2xl bg-white border border-hairline p-4 sm:p-5">
          <div className="flex items-center justify-between gap-3 mb-3">
            <div>
              <h2 className="font-display text-2xl font-semibold text-ink">
                Product Photos
              </h2>
              <p className="text-xs text-ink-muted mt-0.5">
                Tap to shoot straight from your phone camera · up to 6 photos
              </p>
            </div>
            <span className="font-mono tabular-nums text-xs text-ink-muted">
              {images.length}/6
            </span>
          </div>

          <input
            ref={cameraInputRef}
            type="file"
            accept="image/*"
            capture="environment"
            className="hidden"
            onChange={(e) => handleFilesSelected(e.target.files)}
          />
          <input
            ref={galleryInputRef}
            type="file"
            accept="image/*"
            multiple
            className="hidden"
            onChange={(e) => handleFilesSelected(e.target.files)}
          />

          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => cameraInputRef.current?.click()}
              disabled={uploading || images.length >= 6}
              className="min-h-[84px] rounded-2xl bg-brand hover:bg-brand-hover disabled:opacity-50 text-canvas flex flex-col items-center justify-center gap-1.5 px-3 transition-colors cursor-pointer"
            >
              <Camera className="w-6 h-6 text-accent" />
              <span className="text-sm font-semibold">Take Photo</span>
            </button>
            <button
              type="button"
              onClick={() => galleryInputRef.current?.click()}
              disabled={uploading || images.length >= 6}
              className="min-h-[84px] rounded-2xl border border-dashed border-brand/45 bg-brand-soft/55 hover:bg-brand-soft disabled:opacity-50 text-brand flex flex-col items-center justify-center gap-1.5 px-3 transition-colors cursor-pointer"
            >
              <ImagePlus className="w-6 h-6" />
              <span className="text-sm font-semibold">
                {uploading ? 'Processing...' : 'Upload Gallery'}
              </span>
            </button>
          </div>

          {images.length > 0 ? (
            <div className="mt-4 grid grid-cols-3 sm:grid-cols-4 gap-2.5">
              {images.map((src, index) => (
                <div
                  key={`${src.slice(0, 24)}-${index}`}
                  className={`relative aspect-[3/4] rounded-xl overflow-hidden bg-canvas-muted border ${
                    index === 0 ? 'border-accent ring-1 ring-accent' : 'border-hairline'
                  }`}
                >
                  <BoutiqueImage
                    src={src}
                    alt={`Uploaded preview ${index + 1}`}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-x-0 bottom-0 p-1.5 bg-gradient-to-t from-black/75 to-transparent flex items-center justify-between gap-1">
                    <button
                      type="button"
                      onClick={() => moveImageToCover(index)}
                      aria-label={index === 0 ? 'Cover photo' : 'Set as cover photo'}
                      className="min-h-[30px] px-2 rounded-lg text-[10px] font-semibold bg-white/90 text-ink inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Star
                        className={`w-3 h-3 ${
                          index === 0 ? 'fill-accent text-accent' : 'text-ink-muted'
                        }`}
                      />
                      <span>{index === 0 ? 'Cover' : 'Set'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => removeImage(index)}
                      aria-label={`Remove photo ${index + 1}`}
                      className="min-h-[30px] min-w-[30px] rounded-lg bg-black/60 text-white flex items-center justify-center cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="mt-3 flex items-center justify-between gap-3 text-xs text-ink-muted">
              <span>No photo added yet. You can save now or preview with a sample.</span>
              <button
                type="button"
                onClick={handleAddSamplePhoto}
                className="font-semibold text-brand underline underline-offset-2 min-h-[36px] whitespace-nowrap cursor-pointer"
              >
                Use sample
              </button>
            </div>
          )}
        </section>

        {/* Essential Fields */}
        <section className="rounded-2xl bg-white border border-hairline p-4 sm:p-5 flex flex-col gap-5">
          <div>
            <label
              htmlFor="product-title"
              className="block text-sm font-semibold text-ink mb-2"
            >
              Product Title
            </label>
            <input
              id="product-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Emerald Tissue Silk Saree"
              className="w-full min-h-[48px] px-4 rounded-xl border border-hairline bg-canvas text-base text-ink placeholder:text-[#8A918C] focus-visible:outline-2 focus-visible:outline-brand"
            />
          </div>

          <div>
            <span className="block text-sm font-semibold text-ink mb-2">
              Category
            </span>
            <div className="grid grid-cols-3 gap-2">
              {CATEGORIES.map((item) => {
                const active = category === item;
                return (
                  <button
                    key={item}
                    type="button"
                    onClick={() => handleCategoryChange(item)}
                    className={`min-h-[48px] px-3 rounded-xl text-sm font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
                      active
                        ? 'bg-brand border-brand text-canvas'
                        : 'bg-canvas border-hairline text-ink hover:border-brand/40'
                    }`}
                  >
                    {item}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="product-price"
                className="block text-sm font-semibold text-ink mb-2"
              >
                Price (₹)
              </label>
              <input
                id="product-price"
                type="number"
                inputMode="numeric"
                min={0}
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="4990"
                className="w-full min-h-[48px] px-4 rounded-xl border border-hairline bg-canvas font-mono tabular-nums text-base text-ink placeholder:text-[#8A918C] focus-visible:outline-2 focus-visible:outline-brand"
              />
            </div>

            <div>
              <div className="flex items-center justify-between gap-2 mb-2">
                <label
                  htmlFor="product-discount"
                  className="text-sm font-semibold text-ink"
                >
                  Discount Price
                </label>
                {discountPct > 0 && (
                  <span className="text-xs font-mono font-semibold text-accent-deep">
                    {discountPct}% off
                  </span>
                )}
              </div>
              <input
                id="product-discount"
                type="number"
                inputMode="numeric"
                min={0}
                value={discountPrice}
                onChange={(e) => setDiscountPrice(e.target.value)}
                placeholder="Optional"
                className="w-full min-h-[48px] px-4 rounded-xl border border-hairline bg-canvas font-mono tabular-nums text-base text-ink placeholder:text-[#8A918C] focus-visible:outline-2 focus-visible:outline-brand"
              />
            </div>
          </div>

          <div>
            <span className="block text-sm font-semibold text-ink mb-2">
              Available Sizes
            </span>
            <div className="flex flex-wrap gap-2">
              {SIZES.map((size) => {
                const selected = sizes.includes(size);
                return (
                  <button
                    key={size}
                    type="button"
                    onClick={() => toggleSize(size)}
                    aria-pressed={selected}
                    className={`min-h-[44px] min-w-[52px] px-3.5 rounded-xl text-sm font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
                      selected
                        ? 'bg-brand border-brand text-canvas'
                        : 'bg-canvas border-hairline text-ink hover:border-brand/40'
                    }`}
                  >
                    {size}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <span className="block text-sm font-semibold text-ink mb-2">
              Stock Count
            </span>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setStock((s) => Math.max(0, s - 1))}
                aria-label="Decrease stock count"
                className="min-h-[48px] min-w-[48px] rounded-xl border border-hairline bg-canvas hover:bg-canvas-muted flex items-center justify-center text-ink cursor-pointer"
              >
                <Minus className="w-5 h-5" />
              </button>
              <input
                type="number"
                inputMode="numeric"
                min={0}
                value={stock}
                onChange={(e) => setStock(Math.max(0, Number(e.target.value) || 0))}
                aria-label="Stock count"
                className="flex-1 min-h-[48px] px-4 text-center rounded-xl border border-hairline bg-white font-mono tabular-nums text-lg font-semibold text-ink focus-visible:outline-2 focus-visible:outline-brand"
              />
              <button
                type="button"
                onClick={() => setStock((s) => s + 1)}
                aria-label="Increase stock count"
                className="min-h-[48px] min-w-[48px] rounded-xl border border-hairline bg-canvas hover:bg-canvas-muted flex items-center justify-center text-ink cursor-pointer"
              >
                <Plus className="w-5 h-5" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
            <ToggleSwitch
              checked={isNewArrival}
              onChange={() => setIsNewArrival((v) => !v)}
              label="New Arrival"
              description="Highlight in latest drops"
            />
            <ToggleSwitch
              checked={isFeatured}
              onChange={() => setIsFeatured((v) => !v)}
              label="Featured"
              description="Pin to homepage edit"
            />
          </div>
        </section>

        {error && (
          <p
            role="alert"
            className="text-sm font-medium text-[#991B1B] bg-[#FEF2F2] border border-[#FECACA] px-4 py-3 rounded-xl"
          >
            {error}
          </p>
        )}

        <button
          type="submit"
          className="w-full min-h-[54px] px-6 rounded-2xl bg-brand hover:bg-brand-hover active:scale-[0.99] text-canvas text-base font-semibold transition-all cursor-pointer shadow-sm"
        >
          Save Product to Inventory
        </button>
      </div>

      {/* Right Column: Auto-Generated Caption Preview */}
      <aside className="lg:col-span-5 lg:sticky lg:top-[88px] rounded-2xl bg-white border border-hairline p-4 sm:p-5 flex flex-col gap-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="font-display text-2xl font-semibold text-ink">
              Ready-to-Copy Caption
            </h2>
            <p className="text-xs text-ink-muted mt-0.5">
              Auto-updates as you type product details
            </p>
          </div>
        </div>

        <div
          className="inline-flex p-1 rounded-xl bg-canvas-muted self-start"
          role="tablist"
          aria-label="Caption platform"
        >
          <button
            type="button"
            role="tab"
            aria-selected={captionPlatform === 'whatsapp'}
            onClick={() => setCaptionPlatform('whatsapp')}
            className={`min-h-[40px] px-4 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
              captionPlatform === 'whatsapp'
                ? 'bg-brand text-canvas'
                : 'text-ink-muted hover:text-ink'
            }`}
          >
            WhatsApp
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={captionPlatform === 'instagram'}
            onClick={() => setCaptionPlatform('instagram')}
            className={`min-h-[40px] px-4 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
              captionPlatform === 'instagram'
                ? 'bg-brand text-canvas'
                : 'text-ink-muted hover:text-ink'
            }`}
          >
            Instagram
          </button>
        </div>

        <div className="rounded-xl bg-canvas border border-hairline p-4">
          <pre className="whitespace-pre-wrap break-words font-sans text-sm leading-relaxed text-ink">
            {caption}
          </pre>
        </div>

        <button
          type="button"
          onClick={handleCopyCaption}
          className="w-full min-h-[48px] px-4 rounded-xl border border-brand bg-white hover:bg-brand-soft text-brand text-sm font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
        >
          {copied ? (
            <>
              <Check className="w-4 h-4" />
              <span>Copied to Clipboard</span>
            </>
          ) : (
            <>
              <Copy className="w-4 h-4" />
              <span>Copy {captionPlatform === 'whatsapp' ? 'WhatsApp' : 'Instagram'} Caption</span>
            </>
          )}
        </button>
      </aside>
    </form>
  );
}
