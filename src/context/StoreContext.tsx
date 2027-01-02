import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { User } from '@supabase/supabase-js';
import {
  Banner,
  BrandThemeId,
  CartItem,
  MarketingSettings,
  Order,
  OrderStatus,
  Product,
  ScheduledBroadcast,
  SizeOption,
  StoreAd,
  ToastMessage,
} from '../types/boutique';
import {
  BRAND_THEMES,
  FREE_SHIPPING_THRESHOLD,
  INITIAL_ADS,
  INITIAL_BANNERS,
  INITIAL_BROADCASTS,
  INITIAL_MARKETING_SETTINGS,
  INITIAL_ORDERS,
  INITIAL_PRODUCTS,
  STANDARD_SHIPPING_FEE,
} from '../data/mockData';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import {
  deleteAdDb,
  deleteBannerDb,
  deleteBroadcastDb,
  deleteProductDb,
  fetchAdminPrivateData,
  fetchPublicStoreData,
  insertOrderDb,
  saveSiteSettingsDb,
  syncBannerOrderDb,
  updateOrderStatusDb,
  upsertAdDb,
  upsertBannerDb,
  upsertBroadcastDb,
  upsertProductDb,
} from '../lib/supabaseRepo';

const STORAGE_KEY = 'zera_collections_store_v4';

interface PersistedState {
  products: Product[];
  orders: Order[];
  banners: Banner[];
  ads: StoreAd[];
  brandTheme: BrandThemeId;
  cart: CartItem[];
  broadcasts: ScheduledBroadcast[];
  marketingSettings: MarketingSettings;
}

function loadInitialState(): PersistedState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return {
        products: INITIAL_PRODUCTS,
        orders: INITIAL_ORDERS,
        banners: INITIAL_BANNERS,
        ads: INITIAL_ADS,
        brandTheme: 'rose',
        cart: [],
        broadcasts: INITIAL_BROADCASTS,
        marketingSettings: INITIAL_MARKETING_SETTINGS,
      };
    }
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    const validTheme = BRAND_THEMES.some((t) => t.id === parsed.brandTheme)
      ? (parsed.brandTheme as BrandThemeId)
      : 'rose';
    return {
      products:
        Array.isArray(parsed.products) && parsed.products.length > 0
          ? parsed.products
          : INITIAL_PRODUCTS,
      orders:
        Array.isArray(parsed.orders) && parsed.orders.length > 0
          ? parsed.orders
          : INITIAL_ORDERS,
      banners:
        Array.isArray(parsed.banners) && parsed.banners.length > 0
          ? parsed.banners
          : INITIAL_BANNERS,
      ads: Array.isArray(parsed.ads) ? parsed.ads : INITIAL_ADS,
      brandTheme: validTheme,
      cart: Array.isArray(parsed.cart) ? parsed.cart : [],
      broadcasts:
        Array.isArray(parsed.broadcasts) && parsed.broadcasts.length > 0
          ? parsed.broadcasts
          : INITIAL_BROADCASTS,
      marketingSettings: parsed.marketingSettings ?? INITIAL_MARKETING_SETTINGS,
    };
  } catch {
    return {
      products: INITIAL_PRODUCTS,
      orders: INITIAL_ORDERS,
      banners: INITIAL_BANNERS,
      ads: INITIAL_ADS,
      brandTheme: 'rose',
      cart: [],
      broadcasts: INITIAL_BROADCASTS,
      marketingSettings: INITIAL_MARKETING_SETTINGS,
    };
  }
}

interface StoreContextValue {
  products: Product[];
  orders: Order[];
  banners: Banner[];
  ads: StoreAd[];
  brandTheme: BrandThemeId;
  setBrandTheme: (theme: BrandThemeId) => void;
  cart: CartItem[];
  broadcasts: ScheduledBroadcast[];
  marketingSettings: MarketingSettings;
  cartCount: number;
  cartSubtotal: number;
  cartShipping: number;
  cartOpen: boolean;
  setCartOpen: (open: boolean) => void;
  checkoutOpen: boolean;
  setCheckoutOpen: (open: boolean) => void;
  authUser: User | null;
  authLoading: boolean;
  signOut: () => Promise<void>;
  toasts: ToastMessage[];
  addProduct: (input: Omit<Product, 'id' | 'sku' | 'createdAt' | 'inStock'>) => Product;
  updateProduct: (id: string, patch: Partial<Product>) => void;
  toggleProductStock: (id: string) => void;
  deleteProduct: (id: string) => void;
  updateOrderStatus: (id: string, status: OrderStatus) => void;
  placeStorefrontOrder: (input: {
    customerName: string;
    phone: string;
    address: string;
    note?: string;
  }) => Order;
  addToCart: (input: {
    product: Product;
    size: SizeOption;
    color?: string;
    quantity?: number;
    openDrawer?: boolean;
  }) => void;
  updateCartQty: (key: string, quantity: number) => void;
  removeFromCart: (key: string) => void;
  clearCart: () => void;
  addBanner: (input: Omit<Banner, 'id' | 'updatedAt'>) => void;
  updateBanner: (id: string, patch: Partial<Banner>) => void;
  toggleBannerActive: (id: string) => void;
  reorderBanner: (id: string, direction: 'up' | 'down') => void;
  deleteBanner: (id: string) => void;
  addAd: (input: Omit<StoreAd, 'id' | 'updatedAt'>) => void;
  updateAd: (id: string, patch: Partial<StoreAd>) => void;
  toggleAdActive: (id: string) => void;
  deleteAd: (id: string) => void;
  addBroadcast: (input: Omit<ScheduledBroadcast, 'id' | 'createdAt' | 'nextRunLabel'>) => void;
  toggleBroadcastActive: (id: string) => void;
  deleteBroadcast: (id: string) => void;
  updateMarketingSettings: (settings: Omit<MarketingSettings, 'updatedAt'>) => void;
  pushToast: (text: string, tone?: ToastMessage['tone']) => void;
  dismissToast: (id: string) => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [initial] = useState<PersistedState>(() => loadInitialState());
  const [products, setProducts] = useState<Product[]>(initial.products);
  const [orders, setOrders] = useState<Order[]>(initial.orders);
  const [banners, setBanners] = useState<Banner[]>(initial.banners);
  const [ads, setAds] = useState<StoreAd[]>(initial.ads);
  const [brandTheme, setBrandThemeState] = useState<BrandThemeId>(initial.brandTheme);
  const [cart, setCart] = useState<CartItem[]>(initial.cart);
  const [broadcasts, setBroadcasts] = useState<ScheduledBroadcast[]>(initial.broadcasts);
  const [marketingSettings, setMarketingSettings] = useState<MarketingSettings>(
    initial.marketingSettings,
  );
  const [cartOpen, setCartOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [authUser, setAuthUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState<boolean>(isSupabaseConfigured);

  // Apply live theme attribute on <html>
  useEffect(() => {
    document.documentElement.dataset.theme = brandTheme;
  }, [brandTheme]);

  // Persist locally (always keeps shopping cart & acts as instant fallback when Supabase env vars are absent)
  useEffect(() => {
    try {
      const payload: PersistedState = {
        products,
        orders,
        banners,
        ads,
        brandTheme,
        cart,
        broadcasts,
        marketingSettings,
      };
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore quota errors
    }
  }, [products, orders, banners, ads, brandTheme, cart, broadcasts, marketingSettings]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const pushToast = useCallback(
    (text: string, tone: ToastMessage['tone'] = 'success') => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev.slice(-2), { id, text, tone }]);
      window.setTimeout(() => {
        dismissToast(id);
      }, 2800);
    },
    [dismissToast],
  );

  // Hydrate Supabase Auth + Public Storefront Data when configured
  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) {
      setAuthLoading(false);
      return;
    }

    let cancelled = false;

    fetchPublicStoreData()
      .then((data) => {
        if (cancelled) return;
        if (data.products.length > 0) setProducts(data.products);
        if (data.banners.length > 0) setBanners(data.banners);
        if (data.ads.length > 0) setAds(data.ads);
        if (data.brandTheme && BRAND_THEMES.some((t) => t.id === data.brandTheme)) {
          setBrandThemeState(data.brandTheme);
        }
        if (data.marketingSettings) {
          setMarketingSettings(data.marketingSettings);
        }
      })
      .catch(() => {
        // Leave initial data intact and surface a quiet toast only on failure
        if (!cancelled) pushToast('Could not sync storefront data from database.', 'warning');
      });

    supabase.auth.getSession().then(({ data }) => {
      if (cancelled) return;
      setAuthUser(data.session?.user ?? null);
      setAuthLoading(false);
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setAuthUser(session?.user ?? null);
      setAuthLoading(false);
    });

    return () => {
      cancelled = true;
      listener.subscription.unsubscribe();
    };
  }, [pushToast]);

  // Fetch admin-only tables (orders, broadcasts) once authenticated via Supabase
  useEffect(() => {
    if (!isSupabaseConfigured || !authUser) return;
    let cancelled = false;
    fetchAdminPrivateData()
      .then((data) => {
        if (cancelled) return;
        setOrders(data.orders);
        setBroadcasts(data.broadcasts);
      })
      .catch(() => {
        if (!cancelled) {
          pushToast('Ensure your email is in public.admin_users in Supabase.', 'warning');
        }
      });
    return () => {
      cancelled = true;
    };
  }, [authUser, pushToast]);

  const signOut = useCallback(async () => {
    if (supabase) {
      await supabase.auth.signOut();
    }
    setAuthUser(null);
    pushToast('Signed out.', 'info');
  }, [pushToast]);

  const setBrandTheme = useCallback(
    (theme: BrandThemeId) => {
      setBrandThemeState(theme);
      const meta = BRAND_THEMES.find((t) => t.id === theme);
      if (meta) pushToast(`Theme switched to ${meta.name}.`, 'info');
      if (isSupabaseConfigured) {
        saveSiteSettingsDb({ brandTheme: theme }).catch(() =>
          pushToast('Could not save theme to database.', 'warning'),
        );
      }
    },
    [pushToast],
  );

  const addProduct = useCallback(
    (input: Omit<Product, 'id' | 'sku' | 'createdAt' | 'inStock'>): Product => {
      const prefix = input.category.slice(0, 3).toUpperCase();
      const num = Math.floor(400 + Math.random() * 590);
      const newProduct: Product = {
        ...input,
        id: `prod-${Date.now()}`,
        sku: `ZC-${prefix}-${num}`,
        inStock: input.stock > 0,
        createdAt: new Date().toISOString(),
      };
      setProducts((prev) => [newProduct, ...prev]);
      pushToast(`${newProduct.title} added to inventory.`);
      if (isSupabaseConfigured) {
        upsertProductDb(newProduct).catch(() =>
          pushToast('Failed to save product to Supabase.', 'warning'),
        );
      }
      return newProduct;
    },
    [pushToast],
  );

  const updateProduct = useCallback(
    (id: string, patch: Partial<Product>) => {
      let updated: Product | null = null;
      setProducts((prev) =>
        prev.map((item) => {
          if (item.id !== id) return item;
          const nextStock = patch.stock !== undefined ? Math.max(0, patch.stock) : item.stock;
          const nextInStock =
            patch.inStock !== undefined
              ? patch.inStock
              : patch.stock !== undefined
                ? nextStock > 0
                : item.inStock;
          updated = { ...item, ...patch, stock: nextStock, inStock: nextInStock };
          return updated;
        }),
      );
      pushToast('Product details updated.');
      if (isSupabaseConfigured && updated) {
        upsertProductDb(updated).catch(() =>
          pushToast('Failed to update product in Supabase.', 'warning'),
        );
      }
    },
    [pushToast],
  );

  const toggleProductStock = useCallback(
    (id: string) => {
      let message = 'Stock updated.';
      let updated: Product | null = null;
      setProducts((prev) =>
        prev.map((item) => {
          if (item.id !== id) return item;
          const nextInStock = !item.inStock;
          const nextStock = nextInStock && item.stock === 0 ? 1 : item.stock;
          message = nextInStock
            ? `${item.title} marked In Stock.`
            : `${item.title} marked Out of Stock.`;
          updated = { ...item, inStock: nextInStock, stock: nextStock };
          return updated;
        }),
      );
      pushToast(message, 'info');
      if (isSupabaseConfigured && updated) {
        upsertProductDb(updated).catch(() =>
          pushToast('Failed to update stock in Supabase.', 'warning'),
        );
      }
    },
    [pushToast],
  );

  const deleteProduct = useCallback(
    (id: string) => {
      setProducts((prev) => prev.filter((item) => item.id !== id));
      pushToast('Product removed from inventory.', 'info');
      if (isSupabaseConfigured) {
        deleteProductDb(id).catch(() =>
          pushToast('Failed to delete product in Supabase.', 'warning'),
        );
      }
    },
    [pushToast],
  );

  const updateOrderStatus = useCallback(
    (id: string, status: OrderStatus) => {
      setOrders((prev) =>
        prev.map((order) => (order.id === id ? { ...order, status } : order)),
      );
      pushToast(`Order ${id} marked as ${status}.`);
      if (isSupabaseConfigured) {
        updateOrderStatusDb(id, status).catch(() =>
          pushToast('Failed to update order status in Supabase.', 'warning'),
        );
      }
    },
    [pushToast],
  );

  const addToCart = useCallback(
    ({
      product,
      size,
      color,
      quantity = 1,
      openDrawer = true,
    }: {
      product: Product;
      size: SizeOption;
      color?: string;
      quantity?: number;
      openDrawer?: boolean;
    }) => {
      const selectedColor = color ?? product.colors?.[0]?.name ?? 'Boutique Shade';
      const unitPrice =
        product.discountPrice && product.discountPrice < product.price
          ? product.discountPrice
          : product.price;
      const key = `${product.id}__${size}__${selectedColor}`;

      setCart((prev) => {
        const existing = prev.find((item) => item.key === key);
        if (existing) {
          return prev.map((item) =>
            item.key === key
              ? { ...item, quantity: item.quantity + quantity }
              : item,
          );
        }
        return [
          ...prev,
          {
            key,
            productId: product.id,
            title: product.title,
            category: product.category,
            image: product.images[0] ?? '',
            price: unitPrice,
            originalPrice: product.price,
            size,
            color: selectedColor,
            quantity,
          },
        ];
      });

      pushToast(`Added ${product.title} (${size}) to bag.`);
      if (openDrawer) setCartOpen(true);
    },
    [pushToast],
  );

  const updateCartQty = useCallback((key: string, quantity: number) => {
    if (quantity <= 0) {
      setCart((prev) => prev.filter((item) => item.key !== key));
      return;
    }
    setCart((prev) =>
      prev.map((item) => (item.key === key ? { ...item, quantity } : item)),
    );
  }, []);

  const removeFromCart = useCallback(
    (key: string) => {
      setCart((prev) => prev.filter((item) => item.key !== key));
      pushToast('Item removed from bag.', 'info');
    },
    [pushToast],
  );

  const clearCart = useCallback(() => {
    setCart([]);
  }, []);

  const cartCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart],
  );

  const cartSubtotal = useMemo(
    () => cart.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [cart],
  );

  const cartShipping = useMemo(() => {
    if (cartSubtotal === 0) return 0;
    return cartSubtotal >= FREE_SHIPPING_THRESHOLD ? 0 : STANDARD_SHIPPING_FEE;
  }, [cartSubtotal]);

  const placeStorefrontOrder = useCallback(
    ({
      customerName,
      phone,
      address,
      note,
    }: {
      customerName: string;
      phone: string;
      address: string;
      note?: string;
    }): Order => {
      const orderNum = `ZC-${Math.floor(8430 + Math.random() * 560)}`;
      const cityMatch = address.split(',').slice(-1)[0]?.trim() || 'Meppayur';
      const newOrder: Order = {
        id: orderNum,
        customerName: customerName.trim(),
        phone: phone.trim(),
        city: cityMatch,
        address: address.trim(),
        source: 'WhatsApp',
        status: 'Pending',
        items: cart.map((item) => ({
          productId: item.productId,
          title: item.title,
          category: item.category,
          size: item.size,
          quantity: item.quantity,
          unitPrice: item.price,
        })),
        total: cartSubtotal + cartShipping,
        createdAt: 'Today, Just Now',
        note: note?.trim() || undefined,
      };
      setOrders((prev) => [newOrder, ...prev]);
      if (isSupabaseConfigured) {
        insertOrderDb(newOrder).catch(() =>
          pushToast('Order saved locally; check Supabase RLS policy.', 'warning'),
        );
      }
      return newOrder;
    },
    [cart, cartSubtotal, cartShipping, pushToast],
  );

  const addBanner = useCallback(
    (input: Omit<Banner, 'id' | 'updatedAt'>) => {
      const next: Banner = {
        ...input,
        id: `ban-${Date.now()}`,
        updatedAt: 'Updated Just Now',
      };
      setBanners((prev) => {
        const updated = [next, ...prev];
        if (isSupabaseConfigured) {
          syncBannerOrderDb(updated).catch(() =>
            pushToast('Failed to save banner to Supabase.', 'warning'),
          );
        }
        return updated;
      });
      pushToast(`Banner "${next.title}" added.`);
    },
    [pushToast],
  );

  const updateBanner = useCallback(
    (id: string, patch: Partial<Banner>) => {
      let updatedBanner: Banner | null = null;
      let sortOrder = 0;
      setBanners((prev) =>
        prev.map((banner, idx) => {
          if (banner.id !== id) return banner;
          sortOrder = idx;
          updatedBanner = { ...banner, ...patch, updatedAt: 'Updated Just Now' };
          return updatedBanner;
        }),
      );
      pushToast('Banner saved.');
      if (isSupabaseConfigured && updatedBanner) {
        upsertBannerDb(updatedBanner, sortOrder).catch(() =>
          pushToast('Failed to update banner in Supabase.', 'warning'),
        );
      }
    },
    [pushToast],
  );

  const toggleBannerActive = useCallback(
    (id: string) => {
      let message = 'Banner updated.';
      let updatedBanner: Banner | null = null;
      let sortOrder = 0;
      setBanners((prev) =>
        prev.map((banner, idx) => {
          if (banner.id !== id) return banner;
          sortOrder = idx;
          const nextActive = !banner.active;
          message = nextActive
            ? `"${banner.title}" is now active on the storefront.`
            : `"${banner.title}" hidden from storefront.`;
          updatedBanner = { ...banner, active: nextActive, updatedAt: 'Updated Just Now' };
          return updatedBanner;
        }),
      );
      pushToast(message, 'info');
      if (isSupabaseConfigured && updatedBanner) {
        upsertBannerDb(updatedBanner, sortOrder).catch(() =>
          pushToast('Failed to update banner in Supabase.', 'warning'),
        );
      }
    },
    [pushToast],
  );

  const reorderBanner = useCallback(
    (id: string, direction: 'up' | 'down') => {
      setBanners((prev) => {
        const idx = prev.findIndex((item) => item.id === id);
        if (idx === -1) return prev;
        const targetIdx = direction === 'up' ? idx - 1 : idx + 1;
        if (targetIdx < 0 || targetIdx >= prev.length) return prev;
        const copy = [...prev];
        const [moved] = copy.splice(idx, 1);
        copy.splice(targetIdx, 0, moved);
        if (isSupabaseConfigured) {
          syncBannerOrderDb(copy).catch(() =>
            pushToast('Failed to reorder banners in Supabase.', 'warning'),
          );
        }
        return copy;
      });
    },
    [pushToast],
  );

  const deleteBanner = useCallback(
    (id: string) => {
      setBanners((prev) => prev.filter((banner) => banner.id !== id));
      pushToast('Banner deleted.', 'info');
      if (isSupabaseConfigured) {
        deleteBannerDb(id).catch(() =>
          pushToast('Failed to delete banner in Supabase.', 'warning'),
        );
      }
    },
    [pushToast],
  );

  const addAd = useCallback(
    (input: Omit<StoreAd, 'id' | 'updatedAt'>) => {
      const next: StoreAd = {
        ...input,
        id: `ad-${Date.now()}`,
        updatedAt: 'Updated Just Now',
      };
      setAds((prev) => [next, ...prev]);
      pushToast(`Advertisement "${next.title}" added.`);
      if (isSupabaseConfigured) {
        upsertAdDb(next).catch(() =>
          pushToast('Failed to save advertisement to Supabase.', 'warning'),
        );
      }
    },
    [pushToast],
  );

  const updateAd = useCallback(
    (id: string, patch: Partial<StoreAd>) => {
      let updatedAd: StoreAd | null = null;
      setAds((prev) =>
        prev.map((ad) => {
          if (ad.id !== id) return ad;
          updatedAd = { ...ad, ...patch, updatedAt: 'Updated Just Now' };
          return updatedAd;
        }),
      );
      pushToast('Advertisement updated.');
      if (isSupabaseConfigured && updatedAd) {
        upsertAdDb(updatedAd).catch(() =>
          pushToast('Failed to update advertisement in Supabase.', 'warning'),
        );
      }
    },
    [pushToast],
  );

  const toggleAdActive = useCallback(
    (id: string) => {
      let msg = 'Advertisement updated.';
      let updatedAd: StoreAd | null = null;
      setAds((prev) =>
        prev.map((ad) => {
          if (ad.id !== id) return ad;
          const next = !ad.active;
          msg = next
            ? `"${ad.title}" is now visible on the storefront.`
            : `"${ad.title}" hidden from the storefront.`;
          updatedAd = { ...ad, active: next, updatedAt: 'Updated Just Now' };
          return updatedAd;
        }),
      );
      pushToast(msg, 'info');
      if (isSupabaseConfigured && updatedAd) {
        upsertAdDb(updatedAd).catch(() =>
          pushToast('Failed to update advertisement in Supabase.', 'warning'),
        );
      }
    },
    [pushToast],
  );

  const deleteAd = useCallback(
    (id: string) => {
      setAds((prev) => prev.filter((ad) => ad.id !== id));
      pushToast('Advertisement removed.', 'info');
      if (isSupabaseConfigured) {
        deleteAdDb(id).catch(() =>
          pushToast('Failed to delete advertisement in Supabase.', 'warning'),
        );
      }
    },
    [pushToast],
  );

  const addBroadcast = useCallback(
    (input: Omit<ScheduledBroadcast, 'id' | 'createdAt' | 'nextRunLabel'>) => {
      const next: ScheduledBroadcast = {
        ...input,
        id: `bc-${Date.now()}`,
        nextRunLabel:
          input.schedule === 'Daily at 10:00 AM'
            ? 'Tomorrow · 10:00 AM'
            : 'Triggers on next arrival',
        createdAt: 'Today',
      };
      setBroadcasts((prev) => [next, ...prev]);
      pushToast(`Broadcast scheduled for ${next.target}.`);
      if (isSupabaseConfigured) {
        upsertBroadcastDb(next).catch(() =>
          pushToast('Failed to save broadcast in Supabase.', 'warning'),
        );
      }
    },
    [pushToast],
  );

  const toggleBroadcastActive = useCallback(
    (id: string) => {
      let message = 'Broadcast updated.';
      let updatedBc: ScheduledBroadcast | null = null;
      setBroadcasts((prev) =>
        prev.map((item) => {
          if (item.id !== id) return item;
          const nextActive = !item.active;
          message = nextActive ? 'Broadcast resumed.' : 'Broadcast paused.';
          updatedBc = { ...item, active: nextActive };
          return updatedBc;
        }),
      );
      pushToast(message, 'info');
      if (isSupabaseConfigured && updatedBc) {
        upsertBroadcastDb(updatedBc).catch(() =>
          pushToast('Failed to update broadcast in Supabase.', 'warning'),
        );
      }
    },
    [pushToast],
  );

  const deleteBroadcast = useCallback(
    (id: string) => {
      setBroadcasts((prev) => prev.filter((item) => item.id !== id));
      pushToast('Scheduled broadcast removed.', 'info');
      if (isSupabaseConfigured) {
        deleteBroadcastDb(id).catch(() =>
          pushToast('Failed to delete broadcast in Supabase.', 'warning'),
        );
      }
    },
    [pushToast],
  );

  const updateMarketingSettings = useCallback(
    (settings: Omit<MarketingSettings, 'updatedAt'>) => {
      const next = {
        ...settings,
        updatedAt: 'Saved Just Now',
      };
      setMarketingSettings(next);
      pushToast('Digital marketing settings saved.');
      if (isSupabaseConfigured) {
        saveSiteSettingsDb({ marketingSettings: next }).catch(() =>
          pushToast('Failed to save marketing settings in Supabase.', 'warning'),
        );
      }
    },
    [pushToast],
  );

  const value = useMemo(
    () => ({
      products,
      orders,
      banners,
      ads,
      brandTheme,
      setBrandTheme,
      cart,
      broadcasts,
      marketingSettings,
      cartCount,
      cartSubtotal,
      cartShipping,
      cartOpen,
      setCartOpen,
      checkoutOpen,
      setCheckoutOpen,
      authUser,
      authLoading,
      signOut,
      toasts,
      addProduct,
      updateProduct,
      toggleProductStock,
      deleteProduct,
      updateOrderStatus,
      placeStorefrontOrder,
      addToCart,
      updateCartQty,
      removeFromCart,
      clearCart,
      addBanner,
      updateBanner,
      toggleBannerActive,
      reorderBanner,
      deleteBanner,
      addAd,
      updateAd,
      toggleAdActive,
      deleteAd,
      addBroadcast,
      toggleBroadcastActive,
      deleteBroadcast,
      updateMarketingSettings,
      pushToast,
      dismissToast,
    }),
    [
      products,
      orders,
      banners,
      ads,
      brandTheme,
      setBrandTheme,
      cart,
      broadcasts,
      marketingSettings,
      cartCount,
      cartSubtotal,
      cartShipping,
      cartOpen,
      checkoutOpen,
      authUser,
      authLoading,
      signOut,
      toasts,
      addProduct,
      updateProduct,
      toggleProductStock,
      deleteProduct,
      updateOrderStatus,
      placeStorefrontOrder,
      addToCart,
      updateCartQty,
      removeFromCart,
      clearCart,
      addBanner,
      updateBanner,
      toggleBannerActive,
      reorderBanner,
      deleteBanner,
      addAd,
      updateAd,
      toggleAdActive,
      deleteAd,
      addBroadcast,
      toggleBroadcastActive,
      deleteBroadcast,
      updateMarketingSettings,
      pushToast,
      dismissToast,
    ],
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error('useStore must be used inside StoreProvider.');
  }
  return ctx;
}
