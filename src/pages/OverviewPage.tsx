import { useMemo, useState } from 'react';
import { Link } from '@tanstack/react-router';
import {
  AlertTriangle,
  ArrowRight,
  IndianRupee,
  MessageCircle,
  ShoppingBag,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ComposedChart,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useStore } from '../context/StoreContext';
import {
  BASE_TODAY_WHATSAPP_CLICKS,
  BRAND_THEMES,
  CATEGORY_BREAKDOWN_BASE,
  LOW_STOCK_THRESHOLD,
  WEEKLY_ORDER_DATA,
} from '../data/mockData';
import { OrderStatus } from '../types/boutique';
import { formatCompactINR, formatINR } from '../utils/format';

type ChartView = 'orders' | 'clicks' | 'revenue';

const STATUS_OPTIONS: OrderStatus[] = ['Pending', 'Confirmed', 'Shipped', 'Delivered'];

interface TooltipEntry {
  name?: string;
  value?: number;
  color?: string;
  dataKey?: string;
}

function WeeklyTooltip({
  active,
  payload,
  label,
  view,
}: {
  active?: boolean;
  payload?: TooltipEntry[];
  label?: string;
  view: ChartView;
}) {
  if (!active || !payload || payload.length === 0) return null;

  return (
    <div className="rounded-xl bg-ink text-canvas px-3.5 py-2.5 shadow-lg border border-accent/30 text-xs">
      <div className="font-semibold text-accent mb-1.5">{label}</div>
      <div className="flex flex-col gap-1">
        {payload.map((entry) => {
          const val = Number(entry.value ?? 0);
          const formatted = view === 'revenue' ? formatINR(val) : String(val);
          return (
            <div key={entry.dataKey} className="flex items-center justify-between gap-4">
              <span className="text-canvas/80">{entry.name}</span>
              <span className="font-mono tabular-nums font-medium">{formatted}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function OverviewPage() {
  const { products, orders, updateOrderStatus, brandTheme } = useStore();
  const [chartView, setChartView] = useState<ChartView>('orders');
  const activePalette = useMemo(
    () => BRAND_THEMES.find((theme) => theme.id === brandTheme) ?? BRAND_THEMES[0],
    [brandTheme],
  );
  const categoryColors = [activePalette.primary, activePalette.accent, activePalette.third];

  const kpis = useMemo(() => {
    const todayOrders = orders.filter((order) => order.createdAt.startsWith('Today'));
    const pendingCount = orders.filter((order) => order.status === 'Pending').length;
    const estRevenue = todayOrders.reduce((sum, order) => sum + order.total, 0);
    const whatsappToday = todayOrders.filter((order) => order.source === 'WhatsApp').length;
    const lowStockProducts = products.filter(
      (item) => !item.inStock || item.stock <= LOW_STOCK_THRESHOLD,
    );

    return {
      todayOrdersCount: todayOrders.length,
      pendingCount,
      whatsappToday,
      whatsappClicks: BASE_TODAY_WHATSAPP_CLICKS + whatsappToday * 3,
      estRevenue,
      lowStockCount: lowStockProducts.length,
    };
  }, [orders, products]);

  const weeklyChartData = useMemo(
    () =>
      WEEKLY_ORDER_DATA.map((point) => ({
        ...point,
        totalOrders: point.whatsapp + point.razorpay,
      })),
    [],
  );

  const recentOrders = useMemo(() => orders.slice(0, 4), [orders]);

  return (
    <div className="flex flex-col gap-6 lg:gap-8">
      {/* Intro & Quick Staff Action */}
      <section className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <p className="text-xs font-medium text-accent-deep mb-1">
            Boutique Snapshot · Today
          </p>
          <h2 className="font-display text-3xl lg:text-4xl font-semibold text-ink leading-tight text-balance">
            Daily pulse across WhatsApp and web orders
          </h2>
        </div>
        <Link
          to="/admin/products"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-brand hover:text-brand-hover min-h-[44px] sm:min-h-0 whitespace-nowrap shrink-0"
        >
          <span>Manage inventory</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </section>

      {/* 4 KPI Cards */}
      <section
        className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4"
        aria-label="Key performance metrics"
      >
        <Link
          to="/admin/orders"
          className="group rounded-2xl bg-white border border-hairline p-4 sm:p-5 flex flex-col justify-between gap-3 hover:border-brand/40 transition-colors"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs sm:text-sm font-medium text-ink-muted">
              Today&apos;s Orders
            </span>
            <ShoppingBag className="w-4 h-4 text-brand shrink-0" aria-hidden="true" />
          </div>
          <div>
            <div className="font-mono tabular-nums text-2xl sm:text-3xl font-semibold text-ink">
              {kpis.todayOrdersCount}
            </div>
            <p className="text-xs text-ink-muted mt-1">
              {kpis.pendingCount} pending · {kpis.whatsappToday} WhatsApp
            </p>
          </div>
        </Link>

        <div className="rounded-2xl bg-white border border-hairline p-4 sm:p-5 flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs sm:text-sm font-medium text-ink-muted">
              WhatsApp Clicks
            </span>
            <MessageCircle className="w-4 h-4 text-brand shrink-0" aria-hidden="true" />
          </div>
          <div>
            <div className="font-mono tabular-nums text-2xl sm:text-3xl font-semibold text-ink">
              {kpis.whatsappClicks}
            </div>
            <p className="text-xs text-brand mt-1">+18% vs yesterday</p>
          </div>
        </div>

        <div className="rounded-2xl bg-white border border-hairline p-4 sm:p-5 flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs sm:text-sm font-medium text-ink-muted">
              Est. Revenue
            </span>
            <IndianRupee className="w-4 h-4 text-accent-deep shrink-0" aria-hidden="true" />
          </div>
          <div>
            <div className="font-mono tabular-nums text-2xl sm:text-3xl font-semibold text-ink">
              <span className="hidden sm:inline">{formatINR(kpis.estRevenue)}</span>
              <span className="sm:hidden">{formatCompactINR(kpis.estRevenue)}</span>
            </div>
            <p className="text-xs text-ink-muted mt-1">From today&apos;s orders</p>
          </div>
        </div>

        <Link
          to="/admin/products"
          className="group rounded-2xl bg-white border border-hairline p-4 sm:p-5 flex flex-col justify-between gap-3 hover:border-accent-deep/50 transition-colors"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs sm:text-sm font-medium text-ink-muted">
              Low Stock Alerts
            </span>
            <AlertTriangle className="w-4 h-4 text-accent-deep shrink-0" aria-hidden="true" />
          </div>
          <div>
            <div className="font-mono tabular-nums text-2xl sm:text-3xl font-semibold text-accent-deep">
              {kpis.lowStockCount}
            </div>
            <p className="text-xs text-ink-muted mt-1">
              {kpis.lowStockCount === 0
                ? 'All pieces well stocked'
                : `${LOW_STOCK_THRESHOLD} units or fewer`}
            </p>
          </div>
        </Link>
      </section>

      {/* Charts Grid */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 items-stretch">
        {/* Weekly WhatsApp Orders Chart */}
        <div className="lg:col-span-8 rounded-2xl bg-white border border-hairline p-4 sm:p-6 flex flex-col">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
            <div>
              <h3 className="text-base font-semibold text-ink">
                Weekly WhatsApp Orders
              </h3>
              <p className="text-xs text-ink-muted mt-0.5">
                {chartView === 'orders'
                  ? 'WhatsApp vs Razorpay orders with total trend line'
                  : chartView === 'clicks'
                    ? 'Daily WhatsApp storefront inquiry clicks'
                    : 'Estimated daily sales volume (INR)'}
              </p>
            </div>
            <div
              className="inline-flex items-center p-1 rounded-xl bg-canvas-muted self-start sm:self-auto"
              role="tablist"
              aria-label="Chart metric view"
            >
              {(
                [
                  { id: 'orders', label: 'Orders' },
                  { id: 'clicks', label: 'Clicks' },
                  { id: 'revenue', label: 'Revenue' },
                ] as { id: ChartView; label: string }[]
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={chartView === tab.id}
                  onClick={() => setChartView(tab.id)}
                  className={`min-h-[38px] px-3.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                    chartView === tab.id
                      ? 'bg-brand text-canvas'
                      : 'text-ink-muted hover:text-ink'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="h-[250px] sm:h-[290px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart
                data={weeklyChartData}
                margin={{ top: 8, right: 8, left: -16, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#EDE8DE" />
                <XAxis
                  dataKey="day"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#555C58', fontSize: 12 }}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#555C58', fontSize: 11 }}
                  tickFormatter={(value: number) =>
                    chartView === 'revenue' ? formatCompactINR(value) : String(value)
                  }
                />
                <Tooltip content={<WeeklyTooltip view={chartView} />} />
                {chartView === 'orders' && (
                  <>
                    <Bar
                      dataKey="whatsapp"
                      name="WhatsApp"
                      fill={activePalette.primary}
                      radius={[6, 6, 0, 0]}
                      barSize={22}
                    />
                    <Bar
                      dataKey="razorpay"
                      name="Razorpay"
                      fill={activePalette.accent}
                      radius={[6, 6, 0, 0]}
                      barSize={22}
                    />
                    <Line
                      type="monotone"
                      dataKey="totalOrders"
                      name="Total Orders"
                      stroke={activePalette.deep}
                      strokeWidth={2}
                      dot={{ r: 3, fill: activePalette.deep }}
                    />
                  </>
                )}
                {chartView === 'clicks' && (
                  <Bar
                    dataKey="clicks"
                    name="WhatsApp Clicks"
                    fill={activePalette.primary}
                    radius={[6, 6, 0, 0]}
                    barSize={28}
                  />
                )}
                {chartView === 'revenue' && (
                  <>
                    <Bar
                      dataKey="revenue"
                      name="Revenue"
                      fill={activePalette.primary}
                      radius={[6, 6, 0, 0]}
                      barSize={28}
                    />
                    <Line
                      type="monotone"
                      dataKey="revenue"
                      name="Trend"
                      stroke={activePalette.accent}
                      strokeWidth={2}
                      dot={{ r: 3, fill: activePalette.accent }}
                    />
                  </>
                )}
              </ComposedChart>
            </ResponsiveContainer>
          </div>

          {chartView === 'orders' && (
            <div className="mt-4 pt-3 border-t border-hairline flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-ink-muted">
              <span className="inline-flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-xs bg-brand" aria-hidden="true" />
                WhatsApp
              </span>
              <span className="inline-flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-xs bg-accent" aria-hidden="true" />
                Razorpay
              </span>
              <span className="inline-flex items-center gap-2">
                <span className="w-3 h-0.5 bg-ink" aria-hidden="true" />
                Total Trend
              </span>
            </div>
          )}
        </div>

        {/* Top Categories Chart */}
        <div className="lg:col-span-4 rounded-2xl bg-white border border-hairline p-4 sm:p-6 flex flex-col">
          <div className="mb-4">
            <h3 className="text-base font-semibold text-ink">Top Categories</h3>
            <p className="text-xs text-ink-muted mt-0.5">
              Orders across Tops, Sarees, and Maxis
            </p>
          </div>

          <div className="h-[190px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={CATEGORY_BREAKDOWN_BASE}
                layout="vertical"
                margin={{ top: 0, right: 12, left: 0, bottom: 0 }}
              >
                <XAxis type="number" hide />
                <YAxis
                  type="category"
                  dataKey="category"
                  axisLine={false}
                  tickLine={false}
                  width={56}
                  tick={{ fill: '#1A1D1B', fontSize: 13, fontWeight: 500 }}
                />
                <Tooltip
                  formatter={(value) => [`${value ?? 0} orders`, 'Orders']}
                  contentStyle={{
                    backgroundColor: activePalette.deep,
                    border: `1px solid ${activePalette.accent}55`,
                    borderRadius: '12px',
                    color: activePalette.canvas,
                    fontSize: '12px',
                  }}
                  itemStyle={{ color: activePalette.canvas }}
                  labelStyle={{ color: activePalette.accent, fontWeight: 600 }}
                />
                <Bar dataKey="orders" radius={[0, 8, 8, 0]} barSize={24}>
                  {CATEGORY_BREAKDOWN_BASE.map((entry, idx) => (
                    <Cell
                      key={entry.category}
                      fill={categoryColors[idx % categoryColors.length]}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="mt-auto pt-4 border-t border-hairline flex flex-col gap-3">
            {CATEGORY_BREAKDOWN_BASE.map((cat) => (
              <div
                key={cat.category}
                className="flex items-center justify-between text-sm gap-3"
              >
                <span className="font-medium text-ink">{cat.category}</span>
                <span className="text-xs text-ink-muted font-mono tabular-nums">
                  {cat.orders} orders · {formatCompactINR(cat.revenue)} · {cat.share}%
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Recent Orders Snapshot */}
      <section className="rounded-2xl bg-white border border-hairline overflow-hidden">
        <div className="px-4 sm:px-6 py-4 flex items-center justify-between gap-4 border-b border-hairline">
          <div>
            <h3 className="text-base font-semibold text-ink">Recent Orders</h3>
            <p className="text-xs text-ink-muted mt-0.5">
              Update fulfillment status straight from overview
            </p>
          </div>
          <Link
            to="/admin/orders"
            className="text-xs sm:text-sm font-semibold text-brand hover:text-brand-hover min-h-[44px] inline-flex items-center gap-1 whitespace-nowrap shrink-0"
          >
            <span>View all</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="divide-y divide-hairline">
          {recentOrders.map((order) => (
            <div
              key={order.id}
              className="px-4 sm:px-6 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-canvas/70 transition-colors"
            >
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                  <span className="font-semibold text-sm text-ink">
                    {order.customerName}
                  </span>
                  <span className="text-accent" aria-hidden="true">
                    ·
                  </span>
                  <span className="text-xs font-mono tabular-nums text-ink-muted">
                    {order.id}
                  </span>
                </div>
                <p className="text-xs text-ink-muted mt-0.5 truncate">
                  {order.source} · {order.city} · {order.createdAt}
                </p>
              </div>

              <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0">
                <span className="font-mono tabular-nums text-sm font-semibold text-ink">
                  {formatINR(order.total)}
                </span>
                <label className="sr-only" htmlFor={`overview-status-${order.id}`}>
                  Status for order {order.id}
                </label>
                <select
                  id={`overview-status-${order.id}`}
                  value={order.status}
                  onChange={(e) =>
                    updateOrderStatus(order.id, e.target.value as OrderStatus)
                  }
                  className="min-h-[44px] px-3 rounded-xl border border-hairline bg-canvas text-xs font-semibold text-ink focus-visible:outline-2 focus-visible:outline-brand cursor-pointer"
                >
                  {STATUS_OPTIONS.map((status) => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
