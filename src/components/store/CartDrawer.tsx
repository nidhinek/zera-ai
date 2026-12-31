import { useEffect } from 'react';
import { Link } from '@tanstack/react-router';
import { Minus, Plus, ShoppingBag, Trash2, Truck, X } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { FREE_SHIPPING_THRESHOLD } from '../../data/mockData';
import { formatINR } from '../../utils/format';
import { BoutiqueImage } from '../BoutiqueImage';

export function CartDrawer() {
  const {
    cart,
    cartCount,
    cartSubtotal,
    cartShipping,
    cartOpen,
    setCartOpen,
    setCheckoutOpen,
    updateCartQty,
    removeFromCart,
  } = useStore();

  useEffect(() => {
    if (!cartOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setCartOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = prevOverflow;
    };
  }, [cartOpen, setCartOpen]);

  if (!cartOpen) return null;

  const remainingForFreeShip = Math.max(0, FREE_SHIPPING_THRESHOLD - cartSubtotal);
  const progressPct = Math.min(100, (cartSubtotal / FREE_SHIPPING_THRESHOLD) * 100);

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-ink/45 backdrop-blur-[2px]"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) setCartOpen(false);
      }}
      role="dialog"
      aria-modal="true"
      aria-label="Shopping Bag"
    >
      <div className="w-full max-w-md h-full bg-canvas border-l border-hairline flex flex-col shadow-2xl">
        {/* Header */}
        <div className="px-5 py-4 bg-white border-b border-hairline flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-brand" />
            <h2 className="font-display text-2xl font-semibold text-ink">
              Your Bag
            </h2>
            <span className="text-xs font-mono tabular-nums text-ink-muted">
              ({cartCount})
            </span>
          </div>
          <button
            type="button"
            onClick={() => setCartOpen(false)}
            aria-label="Close shopping bag"
            className="min-h-[44px] min-w-[44px] -mr-2 flex items-center justify-center rounded-xl text-ink-muted hover:text-ink hover:bg-canvas-muted cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Free Shipping Bar */}
        {cart.length > 0 && (
          <div className="px-5 py-3 bg-brand-soft/75 border-b border-hairline">
            <div className="flex items-center gap-2 text-xs font-medium text-brand">
              <Truck className="w-4 h-4 shrink-0" />
              {remainingForFreeShip === 0 ? (
                <span>Complimentary Kerala &amp; India shipping unlocked.</span>
              ) : (
                <span>
                  Add <span className="font-mono tabular-nums font-semibold">{formatINR(remainingForFreeShip)}</span> more for free shipping.
                </span>
              )}
            </div>
            <div className="mt-2 h-1.5 rounded-full bg-canvas-muted overflow-hidden">
              <div
                className="h-full rounded-full bg-brand transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>
        )}

        {/* Items */}
        <div className="flex-1 overflow-y-auto px-5 py-4">
          {cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12">
              <ShoppingBag className="w-10 h-10 text-brand/35 stroke-[1.25] mb-3" />
              <p className="font-display text-2xl font-semibold text-ink">
                Your bag is empty
              </p>
              <p className="text-sm text-ink-muted mt-1 max-w-xs">
                Explore handloom sarees, festive maxis, and silk tops curated in Meppayur.
              </p>
              <button
                type="button"
                onClick={() => setCartOpen(false)}
                className="mt-5 min-h-[46px] px-6 rounded-xl bg-brand text-canvas text-sm font-semibold cursor-pointer"
              >
                Continue Shopping
              </button>
            </div>
          ) : (
            <ul className="divide-y divide-hairline">
              {cart.map((item) => (
                <li key={item.key} className="py-4 first:pt-1 flex gap-3.5">
                  <Link
                    to="/product/$productId"
                    params={{ productId: item.productId }}
                    onClick={() => setCartOpen(false)}
                    className="w-20 h-24 rounded-xl overflow-hidden bg-canvas-muted border border-hairline shrink-0"
                  >
                    <BoutiqueImage
                      src={item.image}
                      alt={item.title}
                      className="w-full h-full object-cover"
                    />
                  </Link>

                  <div className="flex-1 min-w-0 flex flex-col justify-between">
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <Link
                          to="/product/$productId"
                          params={{ productId: item.productId }}
                          onClick={() => setCartOpen(false)}
                          className="text-sm font-semibold text-ink leading-snug hover:text-brand line-clamp-2"
                        >
                          {item.title}
                        </Link>
                        <button
                          type="button"
                          onClick={() => removeFromCart(item.key)}
                          aria-label={`Remove ${item.title}`}
                          className="min-h-[34px] min-w-[34px] -mt-1 -mr-1.5 flex items-center justify-center rounded-lg text-ink-muted hover:text-[#991B1B] cursor-pointer shrink-0"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                      <p className="text-xs text-ink-muted mt-0.5">
                        Size {item.size} · {item.color}
                      </p>
                    </div>

                    <div className="flex items-center justify-between gap-3 mt-2.5">
                      <div className="inline-flex items-center rounded-xl border border-hairline bg-white">
                        <button
                          type="button"
                          onClick={() => updateCartQty(item.key, item.quantity - 1)}
                          aria-label="Decrease quantity"
                          className="min-h-[38px] min-w-[38px] flex items-center justify-center text-ink hover:bg-canvas rounded-l-xl cursor-pointer"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="min-w-[28px] text-center font-mono tabular-nums text-xs font-semibold">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateCartQty(item.key, item.quantity + 1)}
                          aria-label="Increase quantity"
                          className="min-h-[38px] min-w-[38px] flex items-center justify-center text-ink hover:bg-canvas rounded-r-xl cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div className="text-right">
                        <span className="font-mono tabular-nums text-sm font-semibold text-ink">
                          {formatINR(item.price * item.quantity)}
                        </span>
                      </div>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Footer */}
        {cart.length > 0 && (
          <div className="p-5 pb-safe bg-white border-t border-hairline flex flex-col gap-3">
            <div className="flex flex-col gap-1.5 text-sm">
              <div className="flex items-center justify-between text-ink-muted">
                <span>Subtotal</span>
                <span className="font-mono tabular-nums text-ink">
                  {formatINR(cartSubtotal)}
                </span>
              </div>
              <div className="flex items-center justify-between text-ink-muted">
                <span>Shipping</span>
                <span className="font-mono tabular-nums text-brand">
                  {cartShipping === 0 ? 'Free' : formatINR(cartShipping)}
                </span>
              </div>
              <div className="flex items-center justify-between pt-2 border-t border-canvas-muted text-base font-semibold text-ink">
                <span>Total</span>
                <span className="font-mono tabular-nums">
                  {formatINR(cartSubtotal + cartShipping)}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                setCartOpen(false);
                setCheckoutOpen(true);
              }}
              className="w-full min-h-[52px] px-6 rounded-xl bg-brand hover:bg-brand-hover text-canvas text-sm font-semibold transition-colors cursor-pointer"
            >
              Proceed to WhatsApp Checkout
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
