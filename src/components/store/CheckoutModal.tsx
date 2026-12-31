import React, { useState } from 'react';
import { CheckCircle2, Copy, CreditCard, MessageCircle } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import {
  buildCartWhatsAppMessage,
  buildWhatsAppHref,
  formatINR,
} from '../../utils/format';
import { BottomSheet } from '../ui/BottomSheet';

interface SubmittedReceipt {
  orderId: string;
  message: string;
  href: string;
  total: number;
  customerName: string;
}

export function CheckoutModal() {
  const {
    cart,
    cartSubtotal,
    cartShipping,
    checkoutOpen,
    setCheckoutOpen,
    placeStorefrontOrder,
    clearCart,
    pushToast,
  } = useStore();

  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [note, setNote] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [receipt, setReceipt] = useState<SubmittedReceipt | null>(null);

  const handleClose = () => {
    setCheckoutOpen(false);
    setError(null);
    if (receipt) {
      setReceipt(null);
      setCustomerName('');
      setPhone('');
      setAddress('');
      setNote('');
    }
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!customerName.trim()) {
      setError('Please enter your full name.');
      return;
    }
    const digits = phone.replace(/\D/g, '');
    if (digits.length < 10) {
      setError('Please enter a valid 10-digit phone number.');
      return;
    }
    if (address.trim().length < 8) {
      setError('Please enter your full delivery address including town and PIN.');
      return;
    }

    setError(null);
    const created = placeStorefrontOrder({ customerName, phone, address, note });
    const message = buildCartWhatsAppMessage({
      orderId: created.id,
      customerName: customerName.trim(),
      phone: phone.trim(),
      address: address.trim(),
      note: note.trim(),
      items: cart.map((item) => ({
        title: item.title,
        size: item.size,
        color: item.color,
        quantity: item.quantity,
        price: item.price,
      })),
      subtotal: cartSubtotal,
      shipping: cartShipping,
    });

    const href = buildWhatsAppHref(message);
    setReceipt({
      orderId: created.id,
      message,
      href,
      total: created.total,
      customerName: created.customerName,
    });
    clearCart();
    pushToast(`Order ${created.id} prepared for WhatsApp.`);
  };

  const handleCopySummary = async () => {
    if (!receipt) return;
    try {
      await navigator.clipboard.writeText(receipt.message);
      pushToast('Order message copied to clipboard.');
    } catch {
      pushToast('Could not copy automatically.', 'warning');
    }
  };

  return (
    <BottomSheet
      open={checkoutOpen}
      onClose={handleClose}
      title={receipt ? 'Order Ready on WhatsApp' : 'WhatsApp Checkout'}
      subtitle={
        receipt
          ? `Reference ${receipt.orderId}`
          : 'Complete your delivery details to confirm with our Meppayur boutique'
      }
    >
      {receipt ? (
        <div className="flex flex-col gap-4">
          <div className="rounded-2xl bg-brand-soft border border-brand/20 p-4 flex items-start gap-3">
            <CheckCircle2 className="w-5 h-5 text-brand shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-semibold text-brand">
                Thank you, {receipt.customerName}
              </p>
              <p className="text-xs text-ink/80 mt-1 leading-relaxed">
                Order <span className="font-mono font-semibold">{receipt.orderId}</span> ({formatINR(receipt.total)}) is saved. Tap below to send the pre-filled message to our WhatsApp desk for confirmation and dispatch.
              </p>
            </div>
          </div>

          <a
            href={receipt.href}
            target="_blank"
            rel="noreferrer"
            className="w-full min-h-[52px] px-5 rounded-xl bg-brand hover:bg-brand-hover text-canvas text-sm font-semibold flex items-center justify-center gap-2 transition-colors"
          >
            <MessageCircle className="w-4 h-4 text-accent" />
            <span>Send Order on WhatsApp</span>
          </a>

          <div className="rounded-xl bg-white border border-hairline p-3.5">
            <pre className="whitespace-pre-wrap break-words font-sans text-xs leading-relaxed text-ink-muted max-h-40 overflow-y-auto">
              {receipt.message}
            </pre>
            <button
              type="button"
              onClick={handleCopySummary}
              className="mt-3 w-full min-h-[44px] px-4 rounded-xl border border-hairline bg-canvas hover:bg-canvas-muted text-xs font-semibold text-ink inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Copy className="w-3.5 h-3.5" />
              <span>Copy Order Message</span>
            </button>
          </div>

          <button
            type="button"
            onClick={handleClose}
            className="w-full min-h-[44px] text-sm font-semibold text-brand hover:underline cursor-pointer"
          >
            Return to Storefront
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          {/* Compact Summary */}
          <div className="rounded-xl bg-white border border-hairline p-3.5 flex flex-col gap-1.5 text-sm">
            <div className="flex items-center justify-between text-ink-muted">
              <span>
                {cart.reduce((sum, item) => sum + item.quantity, 0)} item(s)
              </span>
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
            <div className="flex items-center justify-between pt-1.5 border-t border-canvas-muted font-semibold text-ink">
              <span>Total Payable</span>
              <span className="font-mono tabular-nums">
                {formatINR(cartSubtotal + cartShipping)}
              </span>
            </div>
          </div>

          <div>
            <label
              htmlFor="checkout-name"
              className="block text-sm font-semibold text-ink mb-1.5"
            >
              Full Name
            </label>
            <input
              id="checkout-name"
              type="text"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              placeholder="e.g. Ananya Nair"
              autoComplete="name"
              className="w-full min-h-[48px] px-4 rounded-xl border border-hairline bg-white text-base text-ink placeholder:text-[#8A918C] focus-visible:outline-2 focus-visible:outline-brand"
            />
          </div>

          <div>
            <label
              htmlFor="checkout-phone"
              className="block text-sm font-semibold text-ink mb-1.5"
            >
              Phone / WhatsApp Number
            </label>
            <input
              id="checkout-phone"
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+91 98450 00000"
              autoComplete="tel"
              className="w-full min-h-[48px] px-4 rounded-xl border border-hairline bg-white font-mono text-base text-ink placeholder:text-[#8A918C] focus-visible:outline-2 focus-visible:outline-brand"
            />
          </div>

          <div>
            <label
              htmlFor="checkout-address"
              className="block text-sm font-semibold text-ink mb-1.5"
            >
              Full Delivery Address
            </label>
            <textarea
              id="checkout-address"
              rows={2}
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="House name, road, Meppayur, Kozhikode, 673524"
              autoComplete="street-address"
              className="w-full px-4 py-3 rounded-xl border border-hairline bg-white text-base sm:text-sm text-ink placeholder:text-[#8A918C] focus-visible:outline-2 focus-visible:outline-brand"
            />
          </div>

          <div>
            <label
              htmlFor="checkout-note"
              className="block text-sm font-semibold text-ink mb-1.5"
            >
              Styling or Delivery Note (Optional)
            </label>
            <input
              id="checkout-note"
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="e.g. Gift wrap or blouse tassel preference"
              className="w-full min-h-[46px] px-4 rounded-xl border border-hairline bg-white text-base sm:text-sm text-ink placeholder:text-[#8A918C] focus-visible:outline-2 focus-visible:outline-brand"
            />
          </div>

          {/* Payment Method Comparison */}
          <div className="flex flex-col gap-2 pt-1">
            <span className="text-xs font-semibold text-ink-muted">Payment Option</span>
            <div className="rounded-xl border border-brand bg-brand-soft/65 px-4 py-3 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <MessageCircle className="w-4 h-4 text-brand shrink-0" />
                <span className="text-sm font-semibold text-brand truncate">
                  WhatsApp Confirmation &amp; UPI / COD
                </span>
              </div>
              <span className="text-xs font-medium text-brand shrink-0">Active</span>
            </div>
            <div
              aria-disabled="true"
              className="rounded-xl border border-dashed border-hairline bg-canvas-muted/70 px-4 py-3 flex items-center justify-between gap-3 opacity-75 select-none"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <CreditCard className="w-4 h-4 text-ink-muted shrink-0" />
                <span className="text-sm font-medium text-ink-muted truncate">
                  Online Payment (Razorpay - Phase 2)
                </span>
              </div>
              <span className="text-xs font-mono text-accent-deep shrink-0 whitespace-nowrap">
                Coming soon
              </span>
            </div>
          </div>

          {error && (
            <p
              role="alert"
              className="text-xs font-medium text-[#991B1B] bg-[#FEF2F2] border border-[#FECACA] px-3.5 py-2.5 rounded-xl"
            >
              {error}
            </p>
          )}

          <button
            type="submit"
            className="w-full min-h-[52px] px-5 rounded-xl bg-brand hover:bg-brand-hover text-canvas text-sm font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <MessageCircle className="w-4 h-4 text-accent" />
            <span>Submit Cart on WhatsApp</span>
          </button>
        </form>
      )}
    </BottomSheet>
  );
}
