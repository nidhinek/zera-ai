export type Category = 'Tops' | 'Sarees' | 'Maxis';

export type SizeOption = 'XS' | 'S' | 'M' | 'L' | 'XL' | 'XXL' | 'Free Size';

export type OrderStatus = 'Pending' | 'Confirmed' | 'Shipped' | 'Delivered';

export type OrderSource = 'WhatsApp' | 'Razorpay';

export type FestiveTheme = 'Onam' | 'Eid' | 'Christmas' | 'Seasonal';

export interface ProductColor {
  name: string;
  hex: string;
}

export interface Product {
  id: string;
  sku: string;
  title: string;
  category: Category;
  price: number;
  discountPrice?: number;
  sizes: SizeOption[];
  stock: number;
  inStock: boolean;
  isNewArrival: boolean;
  isFeatured: boolean;
  images: string[];
  createdAt: string;
  colors?: ProductColor[];
  fabric?: string;
  work?: string;
  care?: string;
  description?: string;
  festiveTag?: FestiveTheme;
}

export interface CartItem {
  key: string;
  productId: string;
  title: string;
  category: Category;
  image: string;
  price: number;
  originalPrice: number;
  size: SizeOption;
  color: string;
  quantity: number;
}

export interface OrderItem {
  productId: string;
  title: string;
  category: Category;
  size: SizeOption;
  quantity: number;
  unitPrice: number;
}

export interface Order {
  id: string;
  customerName: string;
  phone: string;
  city: string;
  address?: string;
  source: OrderSource;
  status: OrderStatus;
  items: OrderItem[];
  total: number;
  createdAt: string;
  note?: string;
}

export type BrandThemeId = 'rose' | 'plum' | 'terracotta' | 'emerald';

export interface BrandThemeMeta {
  id: BrandThemeId;
  name: string;
  tagline: string;
  primary: string;
  deep: string;
  canvas: string;
  accent: string;
  third: string;
  swatches: string[];
}

export type AdPlacement = 'mid-catalog' | 'above-footer';

export interface StoreAd {
  id: string;
  kicker: string;
  title: string;
  description: string;
  promoCode: string;
  ctaLabel: string;
  targetCategory: 'All' | Category | 'New Arrivals';
  imageUrl: string;
  placement: AdPlacement;
  active: boolean;
  updatedAt: string;
}

export interface Banner {
  id: string;
  title: string;
  subtitle: string;
  promoCode: string;
  ctaLabel: string;
  imageUrl: string;
  active: boolean;
  updatedAt: string;
  theme?: FestiveTheme;
  targetCategory?: 'All' | Category | 'New Arrivals';
  textAlign?: 'left' | 'center';
}

export interface WeeklyOrderPoint {
  day: string;
  whatsapp: number;
  razorpay: number;
  clicks: number;
  revenue: number;
}

export interface CategoryBreakdownPoint {
  category: Category;
  orders: number;
  revenue: number;
  share: number;
}

export interface ToastMessage {
  id: string;
  text: string;
  tone: 'success' | 'info' | 'warning';
}

export type BroadcastTarget = 'WhatsApp Channel' | 'VIP Customer Group';

export type BroadcastScheduleMode = 'Daily at 10:00 AM' | 'On New Arrival';

export type InstagramTone = 'Festive' | 'Casual' | 'Flash Sale';

export interface ScheduledBroadcast {
  id: string;
  productIds: string[];
  template: string;
  target: BroadcastTarget;
  schedule: BroadcastScheduleMode;
  active: boolean;
  nextRunLabel: string;
  createdAt: string;
}

export interface MarketingSettings {
  metaPixelId: string;
  ga4Id: string;
  seoTitle: string;
  seoDescription: string;
  updatedAt?: string;
}
