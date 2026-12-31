import { useMemo, useState } from 'react';
import { CreditCard, MessageCircle, Phone, Search } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { OrderSource, OrderStatus } from '../types/boutique';
import { formatINR, sanitizePhoneForWhatsApp } from '../utils/format';

const STATUS_OPTIONS: OrderStatus[] = ['Pending', 'Confirmed', 'Shipped', 'Delivered'];

const STATUS_SELECT_STYLES: Record<OrderStatus, string> = {
  Pending: 'border-accent bg-accent-soft text-accent-deep',
  Confirmed: 'border-brand/40 bg-brand-soft text-brand',
  Shipped: 'border-brand bg-brand text-canvas',
  Delivered: 'border-hairline bg-canvas-muted text-ink',
};

export function OrdersPage() {
  const { orders, updateOrderStatus } = useStore();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | OrderStatus>('All');
  const [sourceFilter, setSourceFilter] = useState<'All' | OrderSource>('All');

  const filteredOrders = useMemo(() => {
    const query = search.trim().toLowerCase();
    return orders.filter((order) => {
      if (statusFilter !== 'All' && order.status !== statusFilter) return false;
      if (sourceFilter !== 'All' && order.source !== sourceFilter) return false;
      if (
        query &&
        !order.customerName.toLowerCase().includes(query) &&
        !order.phone.toLowerCase().includes(query) &&
        !order.id.toLowerCase().includes(query) &&
        !order.city.toLowerCase().includes(query)
      ) {
        return false;
      }
      return true;
    });
  }, [orders, search, statusFilter, sourceFilter]);

  return (
    <div className="flex flex-col gap-5">
      {/* Search & Filters */}
      <section className="flex flex-col gap-3">
        <div className="relative">
          <Search
            className="w-4 h-4 text-ink-muted absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search customer name, phone, city, or order ID..."
            aria-label="Search orders"
            className="w-full min-h-[48px] pl-11 pr-4 rounded-xl border border-hairline bg-white text-base sm:text-sm text-ink placeholder:text-[#8A918C] focus-visible:outline-2 focus-visible:outline-brand"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex items-center p-1 rounded-xl bg-canvas-muted overflow-x-auto max-w-full">
            {(['All', ...STATUS_OPTIONS] as ('All' | OrderStatus)[]).map((status) => (
              <button
                key={status}
                type="button"
                onClick={() => setStatusFilter(status)}
                className={`min-h-[40px] px-3 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  statusFilter === status
                    ? 'bg-brand text-canvas'
                    : 'text-ink-muted hover:text-ink'
                }`}
              >
                {status}
              </button>
            ))}
          </div>

          <div className="inline-flex items-center gap-1.5">
            {(['All', 'WhatsApp', 'Razorpay'] as ('All' | OrderSource)[]).map((source) => (
              <button
                key={source}
                type="button"
                onClick={() => setSourceFilter(source)}
                className={`min-h-[40px] px-3 rounded-xl text-xs font-semibold border transition-colors whitespace-nowrap cursor-pointer ${
                  sourceFilter === source
                    ? 'border-brand bg-brand-soft text-brand'
                    : 'border-hairline bg-white text-ink-muted hover:text-ink'
                }`}
              >
                {source}
              </button>
            ))}
          </div>
        </div>
      </section>

      <div className="text-xs text-ink-muted tabular-nums">
        Showing {filteredOrders.length} of {orders.length} orders
      </div>

      {filteredOrders.length === 0 ? (
        <div className="rounded-2xl bg-white border border-hairline py-12 px-6 text-center">
          <p className="font-display text-2xl font-semibold text-ink">
            No orders match those filters
          </p>
          <p className="text-sm text-ink-muted mt-1">
            Try switching back to all statuses or sources.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearch('');
              setStatusFilter('All');
              setSourceFilter('All');
            }}
            className="mt-4 min-h-[44px] px-5 rounded-xl bg-brand text-canvas text-sm font-semibold cursor-pointer"
          >
            Show All Orders
          </button>
        </div>
      ) : (
        <>
          {/* Mobile Cards */}
          <div className="flex flex-col gap-3 lg:hidden">
            {filteredOrders.map((order) => (
              <article
                key={order.id}
                className="rounded-2xl bg-white border border-hairline p-4 flex flex-col gap-3.5"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className="text-base font-semibold text-ink truncate">
                      {order.customerName}
                    </h3>
                    <p className="text-xs text-ink-muted mt-0.5 font-mono tabular-nums">
                      {order.id} · {order.city} · {order.createdAt}
                    </p>
                  </div>
                  <span className="font-mono tabular-nums text-base font-semibold text-ink shrink-0">
                    {formatINR(order.total)}
                  </span>
                </div>

                {/* Items */}
                <div className="pt-3 border-t border-canvas-muted flex flex-col gap-1.5">
                  {order.items.map((item, idx) => (
                    <div
                      key={`${order.id}-${item.productId}-${idx}`}
                      className="text-sm text-ink flex items-baseline justify-between gap-2"
                    >
                      <span className="min-w-0">
                        <span className="font-mono tabular-nums text-ink-muted">
                          {item.quantity}×
                        </span>{' '}
                        {item.title}{' '}
                        <span className="text-xs text-ink-muted">({item.size})</span>
                      </span>
                    </div>
                  ))}
                  {order.note && (
                    <p className="text-xs text-accent-deep mt-0.5">Note: {order.note}</p>
                  )}
                </div>

                {/* Contact & Source */}
                <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-canvas-muted">
                  <div className="flex items-center gap-2 text-xs text-ink-muted">
                    {order.source === 'WhatsApp' ? (
                      <MessageCircle className="w-3.5 h-3.5 text-brand" aria-hidden="true" />
                    ) : (
                      <CreditCard className="w-3.5 h-3.5 text-accent-deep" aria-hidden="true" />
                    )}
                    <span className="font-medium text-ink">{order.source}</span>
                  </div>

                  <div className="flex items-center gap-2">
                    <a
                      href={`tel:${order.phone.replace(/\s+/g, '')}`}
                      className="min-h-[40px] px-3 rounded-xl border border-hairline bg-canvas text-xs font-semibold text-ink inline-flex items-center gap-1.5 whitespace-nowrap"
                    >
                      <Phone className="w-3.5 h-3.5 text-brand" />
                      <span>Call</span>
                    </a>
                    <a
                      href={`https://wa.me/${sanitizePhoneForWhatsApp(order.phone)}?text=${encodeURIComponent(
                        `Hello ${order.customerName}, regarding your Zera Collections order ${order.id}.`,
                      )}`}
                      target="_blank"
                      rel="noreferrer"
                      className="min-h-[40px] px-3 rounded-xl border border-brand/30 bg-brand-soft text-xs font-semibold text-brand inline-flex items-center gap-1.5 whitespace-nowrap"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      <span>Message</span>
                    </a>
                  </div>
                </div>

                {/* Large Status Dropdown */}
                <div>
                  <label
                    htmlFor={`mobile-status-${order.id}`}
                    className="sr-only"
                  >
                    Order status for {order.customerName}
                  </label>
                  <select
                    id={`mobile-status-${order.id}`}
                    value={order.status}
                    onChange={(e) =>
                      updateOrderStatus(order.id, e.target.value as OrderStatus)
                    }
                    className={`w-full min-h-[48px] px-4 rounded-xl border text-sm font-semibold focus-visible:outline-2 focus-visible:outline-brand cursor-pointer ${
                      STATUS_SELECT_STYLES[order.status]
                    }`}
                  >
                    {STATUS_OPTIONS.map((status) => (
                      <option key={status} value={status} className="bg-white text-ink">
                        Status: {status}
                      </option>
                    ))}
                  </select>
                </div>
              </article>
            ))}
          </div>

          {/* Desktop Clean Table */}
          <div className="hidden lg:block rounded-2xl bg-white border border-hairline overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-hairline bg-canvas text-xs font-semibold text-ink-muted">
                    <th className="py-3.5 px-5">Order</th>
                    <th className="py-3.5 px-4">Customer &amp; Phone</th>
                    <th className="py-3.5 px-4">Items</th>
                    <th className="py-3.5 px-4">Source</th>
                    <th className="py-3.5 px-4 text-right">Total</th>
                    <th className="py-3.5 px-5 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-hairline">
                  {filteredOrders.map((order) => (
                    <tr key={order.id} className="hover:bg-canvas/70 transition-colors">
                      <td className="py-4 px-5 align-top">
                        <div className="font-mono tabular-nums text-sm font-medium text-ink">
                          {order.id}
                        </div>
                        <div className="text-xs text-ink-muted mt-0.5 whitespace-nowrap">
                          {order.createdAt}
                        </div>
                      </td>

                      <td className="py-4 px-4 align-top">
                        <div className="text-sm font-semibold text-ink">
                          {order.customerName}
                        </div>
                        <div className="mt-0.5 flex items-center gap-2 text-xs text-ink-muted">
                          <a
                            href={`tel:${order.phone.replace(/\s+/g, '')}`}
                            className="font-mono tabular-nums hover:text-brand whitespace-nowrap"
                          >
                            {order.phone}
                          </a>
                          <span aria-hidden="true">·</span>
                          <span>{order.city}</span>
                        </div>
                      </td>

                      <td className="py-4 px-4 align-top max-w-xs">
                        <div className="flex flex-col gap-1">
                          {order.items.map((item, idx) => (
                            <div
                              key={`${order.id}-${item.productId}-${idx}`}
                              className="text-sm text-ink leading-snug"
                            >
                              <span className="font-mono tabular-nums text-ink-muted">
                                {item.quantity}×
                              </span>{' '}
                              {item.title}{' '}
                              <span className="text-xs text-ink-muted">({item.size})</span>
                            </div>
                          ))}
                        </div>
                        {order.note && (
                          <p className="text-xs text-accent-deep mt-1">Note: {order.note}</p>
                        )}
                      </td>

                      <td className="py-4 px-4 align-top whitespace-nowrap">
                        <span className="inline-flex items-center gap-1.5 text-sm font-medium text-ink">
                          {order.source === 'WhatsApp' ? (
                            <MessageCircle className="w-4 h-4 text-brand" aria-hidden="true" />
                          ) : (
                            <CreditCard className="w-4 h-4 text-accent-deep" aria-hidden="true" />
                          )}
                          {order.source}
                        </span>
                      </td>

                      <td className="py-4 px-4 align-top text-right whitespace-nowrap">
                        <span className="font-mono tabular-nums text-sm font-semibold text-ink">
                          {formatINR(order.total)}
                        </span>
                      </td>

                      <td className="py-4 px-5 align-top text-right whitespace-nowrap">
                        <label htmlFor={`desktop-status-${order.id}`} className="sr-only">
                          Order status for {order.id}
                        </label>
                        <select
                          id={`desktop-status-${order.id}`}
                          value={order.status}
                          onChange={(e) =>
                            updateOrderStatus(order.id, e.target.value as OrderStatus)
                          }
                          className={`min-h-[42px] px-3.5 rounded-xl border text-xs font-semibold focus-visible:outline-2 focus-visible:outline-brand cursor-pointer ${
                            STATUS_SELECT_STYLES[order.status]
                          }`}
                        >
                          {STATUS_OPTIONS.map((status) => (
                            <option key={status} value={status} className="bg-white text-ink">
                              {status}
                            </option>
                          ))}
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
