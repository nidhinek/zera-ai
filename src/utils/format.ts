import { Category, SizeOption } from '../types/boutique';

export function formatINR(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatCompactINR(amount: number): string {
  if (amount >= 100000) {
    return `₹${(amount / 100000).toFixed(2).replace(/\.00$/, '')}L`;
  }
  if (amount >= 1000) {
    return `₹${(amount / 1000).toFixed(1).replace(/\.0$/, '')}k`;
  }
  return `₹${amount}`;
}

export function getDiscountPercent(price: number, discountPrice?: number): number {
  if (!discountPrice || discountPrice <= 0 || discountPrice >= price) return 0;
  return Math.round(((price - discountPrice) / price) * 100);
}

export function sanitizePhoneForWhatsApp(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  if (digits.length === 10) return `91${digits}`;
  return digits;
}

export interface CaptionInput {
  title: string;
  category: Category;
  price: number;
  discountPrice?: number;
  sizes: SizeOption[];
  isNewArrival: boolean;
  isFeatured: boolean;
  platform: 'instagram' | 'whatsapp';
}

export function generateProductCaption(input: CaptionInput): string {
  const title = input.title.trim() || 'Signature Boutique Piece';
  const hasDiscount =
    input.discountPrice !== undefined &&
    input.discountPrice > 0 &&
    input.discountPrice < input.price;
  const effectivePrice = hasDiscount ? input.discountPrice! : input.price;
  const discountPct = hasDiscount ? getDiscountPercent(input.price, input.discountPrice) : 0;
  const sizeLine =
    input.sizes.length > 0 ? input.sizes.join(', ') : 'Select sizes available';

  const opener = input.isNewArrival
    ? 'New Arrival at Zera Collections'
    : input.isFeatured
      ? 'Featured Edit at Zera Collections'
      : 'Now Available at Zera Collections';

  if (input.platform === 'whatsapp') {
    const priceLine =
      input.price > 0
        ? hasDiscount
          ? `Price: ${formatINR(effectivePrice)} (MRP ${formatINR(input.price)} · ${discountPct}% Off)`
          : `Price: ${formatINR(effectivePrice)}`
        : 'Price: Available on request';

    return [
      `*${opener}*`,
      ``,
      `*${title}*`,
      `Category: ${input.category}`,
      priceLine,
      `Sizes: ${sizeLine}`,
      ``,
      `Limited boutique pieces ready to ship. Reply with your size to reserve on WhatsApp.`,
      `Zera Collections`,
    ].join('\n');
  }

  const priceLine =
    input.price > 0
      ? hasDiscount
        ? `${formatINR(effectivePrice)} (was ${formatINR(input.price)}, ${discountPct}% off)`
        : `${formatINR(effectivePrice)}`
      : 'DM for price';

  const tagMap: Record<Category, string> = {
    Sarees: '#ZeraCollections #HandloomSarees #SilkSaree #FestiveDrape #BoutiqueIndia',
    Maxis: '#ZeraCollections #BoutiqueMaxis #FestiveGown #EthnicWear #EveningElegance',
    Tops: '#ZeraCollections #FestiveTops #ContemporaryEthnic #BoutiqueStyle #CuratedWear',
  };

  return [
    `${opener} — ${title}`,
    ``,
    `Crafted in our signature ${input.category.toLowerCase()} edit for understated occasion dressing.`,
    `Price: ${priceLine}`,
    `Available sizes: ${sizeLine}`,
    ``,
    `Tap the link in bio or WhatsApp us to order before this batch sells out.`,
    ``,
    tagMap[input.category],
  ].join('\n');
}

export const STORE_WHATSAPP_NUMBER = '919847012345';

export function buildSingleProductWhatsAppMessage(params: {
  title: string;
  size: SizeOption;
  color?: string;
  price: number;
  quantity: number;
  url?: string;
}): string {
  const lines = [
    'Hello Zera Collections, I would like to order:',
    '',
    `Product: ${params.title}`,
    ...(params.color ? [`Color: ${params.color}`] : []),
    `Size: ${params.size}`,
    `Price: ${formatINR(params.price)}`,
    `Quantity: ${params.quantity}`,
    `Total: ${formatINR(params.price * params.quantity)}`,
    ...(params.url ? ['', `Link: ${params.url}`] : []),
    '',
    'Please confirm availability and delivery details.',
  ];
  return lines.join('\n');
}

export function buildCartWhatsAppMessage(params: {
  orderId: string;
  customerName: string;
  phone: string;
  address: string;
  note?: string;
  items: { title: string; size: SizeOption; color: string; quantity: number; price: number }[];
  subtotal: number;
  shipping: number;
}): string {
  const itemLines = params.items.map(
    (item, index) =>
      `${index + 1}. ${item.title} (${item.size}${item.color ? `, ${item.color}` : ''}) × ${item.quantity} — ${formatINR(
        item.price * item.quantity,
      )}`,
  );

  return [
    `Hello Zera Collections! New Order Request (${params.orderId})`,
    '',
    '*Items:*',
    ...itemLines,
    '',
    `Subtotal: ${formatINR(params.subtotal)}`,
    `Shipping: ${params.shipping === 0 ? 'Free' : formatINR(params.shipping)}`,
    `*Total Payable: ${formatINR(params.subtotal + params.shipping)}*`,
    '',
    '*Customer Details:*',
    `Name: ${params.customerName}`,
    `Phone: ${params.phone}`,
    `Address: ${params.address}`,
    ...(params.note?.trim() ? [`Note: ${params.note.trim()}`] : []),
    '',
    'Payment Preference: WhatsApp Confirmation (Phase 1)',
  ].join('\n');
}

export function buildWhatsAppHref(message: string, phone = STORE_WHATSAPP_NUMBER): string {
  return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
}

export async function compressImageToDataUrl(file: File, maxDimension = 960): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read selected file.'));
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      if (!result) {
        reject(new Error('Empty image data.'));
        return;
      }
      const img = new Image();
      img.onerror = () => resolve(result);
      img.onload = () => {
        const scale = Math.min(1, maxDimension / Math.max(img.width, img.height));
        const width = Math.max(1, Math.round(img.width * scale));
        const height = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(result);
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        try {
          resolve(canvas.toDataURL('image/jpeg', 0.8));
        } catch {
          resolve(result);
        }
      };
      img.src = result;
    };
    reader.readAsDataURL(file);
  });
}
