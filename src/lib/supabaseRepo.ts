import {
  Banner,
  BrandThemeId,
  MarketingSettings,
  Order,
  OrderStatus,
  Product,
  ScheduledBroadcast,
  StoreAd,
} from '../types/boutique';
import { supabase } from './supabase';

/* eslint-disable @typescript-eslint/no-explicit-any */

function mapProductFromRow(row: any): Product {
  return {
    id: row.id,
    sku: row.sku,
    title: row.title,
    category: row.category,
    price: Number(row.price),
    discountPrice: row.discount_price !== null && row.discount_price !== undefined ? Number(row.discount_price) : undefined,
    sizes: Array.isArray(row.sizes) ? row.sizes : [],
    stock: Number(row.stock ?? 0),
    inStock: Boolean(row.in_stock),
    isNewArrival: Boolean(row.is_new_arrival),
    isFeatured: Boolean(row.is_featured),
    images: Array.isArray(row.images) ? row.images : [],
    colors: Array.isArray(row.colors) ? row.colors : [],
    fabric: row.fabric ?? undefined,
    work: row.work ?? undefined,
    care: row.care ?? undefined,
    description: row.description ?? undefined,
    festiveTag: row.festive_tag ?? undefined,
    createdAt: row.created_at ?? new Date().toISOString(),
  };
}

function mapProductToRow(product: Product) {
  return {
    id: product.id,
    sku: product.sku,
    title: product.title,
    category: product.category,
    price: product.price,
    discount_price: product.discountPrice ?? null,
    sizes: product.sizes,
    stock: product.stock,
    in_stock: product.inStock,
    is_new_arrival: product.isNewArrival,
    is_featured: product.isFeatured,
    images: product.images,
    colors: product.colors ?? [],
    fabric: product.fabric ?? null,
    work: product.work ?? null,
    care: product.care ?? null,
    description: product.description ?? null,
    festive_tag: product.festiveTag ?? null,
  };
}

function mapOrderFromRow(row: any): Order {
  return {
    id: row.id,
    customerName: row.customer_name,
    phone: row.phone,
    city: row.city ?? 'Meppayur',
    address: row.address ?? undefined,
    source: row.source,
    status: row.status,
    items: Array.isArray(row.items) ? row.items : [],
    total: Number(row.total ?? 0),
    note: row.note ?? undefined,
    createdAt: row.created_at_label ?? 'Today',
  };
}

function mapBannerFromRow(row: any): Banner {
  return {
    id: row.id,
    title: row.title,
    subtitle: row.subtitle ?? '',
    promoCode: row.promo_code ?? '',
    ctaLabel: row.cta_label ?? 'Explore Edit',
    imageUrl: row.image_url,
    active: Boolean(row.active),
    theme: row.theme ?? undefined,
    targetCategory: row.target_category ?? 'All',
    textAlign: row.text_align ?? 'left',
    updatedAt: row.updated_at_label ?? 'Updated Today',
  };
}

function mapBannerToRow(banner: Banner, sortOrder: number) {
  return {
    id: banner.id,
    title: banner.title,
    subtitle: banner.subtitle,
    promo_code: banner.promoCode,
    cta_label: banner.ctaLabel,
    image_url: banner.imageUrl,
    active: banner.active,
    theme: banner.theme ?? 'Seasonal',
    target_category: banner.targetCategory ?? 'All',
    text_align: banner.textAlign ?? 'left',
    sort_order: sortOrder,
    updated_at_label: banner.updatedAt,
  };
}

function mapAdFromRow(row: any): StoreAd {
  return {
    id: row.id,
    kicker: row.kicker ?? 'Boutique Feature',
    title: row.title,
    description: row.description ?? '',
    promoCode: row.promo_code ?? '',
    ctaLabel: row.cta_label ?? 'Shop Now',
    targetCategory: row.target_category ?? 'New Arrivals',
    imageUrl: row.image_url,
    placement: row.placement ?? 'mid-catalog',
    active: Boolean(row.active),
    updatedAt: row.updated_at_label ?? 'Updated Today',
  };
}

function mapAdToRow(ad: StoreAd) {
  return {
    id: ad.id,
    kicker: ad.kicker,
    title: ad.title,
    description: ad.description,
    promo_code: ad.promoCode,
    cta_label: ad.ctaLabel,
    target_category: ad.targetCategory,
    image_url: ad.imageUrl,
    placement: ad.placement,
    active: ad.active,
    updated_at_label: ad.updatedAt,
  };
}

function mapBroadcastFromRow(row: any): ScheduledBroadcast {
  return {
    id: row.id,
    productIds: Array.isArray(row.product_ids) ? row.product_ids : [],
    template: row.template,
    target: row.target,
    schedule: row.schedule,
    active: Boolean(row.active),
    nextRunLabel: row.next_run_label ?? 'Tomorrow · 10:00 AM',
    createdAt: row.created_at_label ?? 'Today',
  };
}

export async function fetchPublicStoreData(): Promise<{
  products: Product[];
  banners: Banner[];
  ads: StoreAd[];
  brandTheme?: BrandThemeId;
  marketingSettings?: MarketingSettings;
}> {
  if (!supabase) throw new Error('Supabase is not configured.');

  const [productsRes, bannersRes, adsRes, settingsRes] = await Promise.all([
    supabase.from('products').select('*').order('created_at', { ascending: false }).limit(200),
    supabase.from('banners').select('*').order('sort_order', { ascending: true }).limit(50),
    supabase.from('store_ads').select('*').order('updated_at', { ascending: false }).limit(50),
    supabase.from('site_settings').select('*').eq('id', 'default').maybeSingle(),
  ]);

  if (productsRes.error) throw productsRes.error;
  if (bannersRes.error) throw bannersRes.error;
  if (adsRes.error) throw adsRes.error;

  const settings = settingsRes.data;

  return {
    products: (productsRes.data ?? []).map(mapProductFromRow),
    banners: (bannersRes.data ?? []).map(mapBannerFromRow),
    ads: (adsRes.data ?? []).map(mapAdFromRow),
    brandTheme: settings?.brand_theme as BrandThemeId | undefined,
    marketingSettings: settings
      ? {
          metaPixelId: settings.meta_pixel_id ?? '',
          ga4Id: settings.ga4_id ?? '',
          seoTitle: settings.seo_title ?? '',
          seoDescription: settings.seo_description ?? '',
          updatedAt: settings.updated_at_label ?? 'Saved',
        }
      : undefined,
  };
}

export async function fetchAdminPrivateData(): Promise<{
  orders: Order[];
  broadcasts: ScheduledBroadcast[];
}> {
  if (!supabase) throw new Error('Supabase is not configured.');

  const [ordersRes, broadcastsRes] = await Promise.all([
    supabase.from('orders').select('*').order('created_at', { ascending: false }).limit(200),
    supabase.from('broadcasts').select('*').order('created_at', { ascending: false }).limit(100),
  ]);

  if (ordersRes.error) throw ordersRes.error;
  if (broadcastsRes.error) throw broadcastsRes.error;

  return {
    orders: (ordersRes.data ?? []).map(mapOrderFromRow),
    broadcasts: (broadcastsRes.data ?? []).map(mapBroadcastFromRow),
  };
}

export async function upsertProductDb(product: Product) {
  if (!supabase) return;
  const { error } = await supabase.from('products').upsert(mapProductToRow(product));
  if (error) throw error;
}

export async function deleteProductDb(id: string) {
  if (!supabase) return;
  const { error } = await supabase.from('products').delete().eq('id', id);
  if (error) throw error;
}

export async function insertOrderDb(order: Order) {
  if (!supabase) return;
  const { error } = await supabase.from('orders').insert({
    id: order.id,
    customer_name: order.customerName,
    phone: order.phone,
    city: order.city,
    address: order.address ?? null,
    source: 'WhatsApp',
    status: 'Pending',
    items: order.items,
    total: order.total,
    note: order.note ?? null,
    created_at_label: order.createdAt,
  });
  if (error) throw error;
}

export async function updateOrderStatusDb(id: string, status: OrderStatus) {
  if (!supabase) return;
  const { error } = await supabase.from('orders').update({ status }).eq('id', id);
  if (error) throw error;
}

export async function upsertBannerDb(banner: Banner, sortOrder: number) {
  if (!supabase) return;
  const { error } = await supabase.from('banners').upsert(mapBannerToRow(banner, sortOrder));
  if (error) throw error;
}

export async function syncBannerOrderDb(banners: Banner[]) {
  if (!supabase) return;
  const rows = banners.map((banner, idx) => mapBannerToRow(banner, idx));
  const { error } = await supabase.from('banners').upsert(rows);
  if (error) throw error;
}

export async function deleteBannerDb(id: string) {
  if (!supabase) return;
  const { error } = await supabase.from('banners').delete().eq('id', id);
  if (error) throw error;
}

export async function upsertAdDb(ad: StoreAd) {
  if (!supabase) return;
  const { error } = await supabase.from('store_ads').upsert(mapAdToRow(ad));
  if (error) throw error;
}

export async function deleteAdDb(id: string) {
  if (!supabase) return;
  const { error } = await supabase.from('store_ads').delete().eq('id', id);
  if (error) throw error;
}

export async function upsertBroadcastDb(bc: ScheduledBroadcast) {
  if (!supabase) return;
  const { error } = await supabase.from('broadcasts').upsert({
    id: bc.id,
    product_ids: bc.productIds,
    template: bc.template,
    target: bc.target,
    schedule: bc.schedule,
    active: bc.active,
    next_run_label: bc.nextRunLabel,
    created_at_label: bc.createdAt,
  });
  if (error) throw error;
}

export async function deleteBroadcastDb(id: string) {
  if (!supabase) return;
  const { error } = await supabase.from('broadcasts').delete().eq('id', id);
  if (error) throw error;
}

export async function saveSiteSettingsDb(patch: {
  brandTheme?: BrandThemeId;
  marketingSettings?: MarketingSettings;
}) {
  if (!supabase) return;
  const update: {
    id: string;
    brand_theme?: string;
    meta_pixel_id?: string;
    ga4_id?: string;
    seo_title?: string;
    seo_description?: string;
    updated_at_label?: string;
  } = { id: 'default' };
  if (patch.brandTheme) update.brand_theme = patch.brandTheme;
  if (patch.marketingSettings) {
    update.meta_pixel_id = patch.marketingSettings.metaPixelId;
    update.ga4_id = patch.marketingSettings.ga4Id;
    update.seo_title = patch.marketingSettings.seoTitle;
    update.seo_description = patch.marketingSettings.seoDescription;
    update.updated_at_label = patch.marketingSettings.updatedAt ?? 'Saved Just Now';
  }
  const { error } = await supabase.from('site_settings').upsert(update);
  if (error) throw error;
}
