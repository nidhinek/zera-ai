import { useMemo, useState } from 'react';
import { Link } from '@tanstack/react-router';
import { Minus, Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { LOW_STOCK_THRESHOLD } from '../data/mockData';
import { Category, Product } from '../types/boutique';
import { formatINR } from '../utils/format';
import { BoutiqueImage } from '../components/BoutiqueImage';
import { BottomSheet } from '../components/ui/BottomSheet';
import { ToggleSwitch } from '../components/ui/ToggleSwitch';

type CategoryFilter = 'All' | Category;
type StockFilter = 'All' | 'Low' | 'Out';

export function ProductsPage() {
  const { products, toggleProductStock, updateProduct, deleteProduct } = useStore();

  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>('All');
  const [stockFilter, setStockFilter] = useState<StockFilter>('All');

  const [editing, setEditing] = useState<Product | null>(null);
  const [editPrice, setEditPrice] = useState('');
  const [editDiscount, setEditDiscount] = useState('');
  const [editStock, setEditStock] = useState(0);
  const [editNewArrival, setEditNewArrival] = useState(false);
  const [editFeatured, setEditFeatured] = useState(false);
  const [editError, setEditError] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const openEditor = (product: Product) => {
    setEditing(product);
    setEditPrice(String(product.price));
    setEditDiscount(product.discountPrice ? String(product.discountPrice) : '');
    setEditStock(product.stock);
    setEditNewArrival(product.isNewArrival);
    setEditFeatured(product.isFeatured);
    setEditError(null);
    setConfirmDelete(false);
  };

  const handleSaveEdit = () => {
    if (!editing) return;
    const nextPrice = Number(editPrice) || 0;
    const nextDiscount = editDiscount.trim() ? Number(editDiscount) : undefined;
    if (nextPrice <= 0) {
      setEditError('Enter a valid regular price.');
      return;
    }
    if (nextDiscount !== undefined && nextDiscount >= nextPrice) {
      setEditError('Discount price must be lower than regular price.');
      return;
    }
    updateProduct(editing.id, {
      price: nextPrice,
      discountPrice: nextDiscount && nextDiscount > 0 ? nextDiscount : undefined,
      stock: editStock,
      inStock: editStock > 0,
      isNewArrival: editNewArrival,
      isFeatured: editFeatured,
    });
    setEditing(null);
  };

  const handleDelete = () => {
    if (!editing) return;
    deleteProduct(editing.id);
    setEditing(null);
  };

  const filteredProducts = useMemo(() => {
    const query = search.trim().toLowerCase();
    return products.filter((item) => {
      if (categoryFilter !== 'All' && item.category !== categoryFilter) return false;
      if (stockFilter === 'Low' && (!item.inStock || item.stock > LOW_STOCK_THRESHOLD)) return false;
      if (stockFilter === 'Out' && item.inStock) return false;
      if (
        query &&
        !item.title.toLowerCase().includes(query) &&
        !item.sku.toLowerCase().includes(query) &&
        !item.category.toLowerCase().includes(query)
      ) {
        return false;
      }
      return true;
    });
  }, [products, search, categoryFilter, stockFilter]);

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
            placeholder="Search by piece name, SKU, or category..."
            aria-label="Search products"
            className="w-full min-h-[48px] pl-11 pr-4 rounded-xl border border-hairline bg-white text-base sm:text-sm text-ink placeholder:text-[#8A918C] focus-visible:outline-2 focus-visible:outline-brand"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex items-center p-1 rounded-xl bg-canvas-muted overflow-x-auto max-w-full">
            {(['All', 'Tops', 'Sarees', 'Maxis'] as CategoryFilter[]).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategoryFilter(cat)}
                className={`min-h-[40px] px-3.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  categoryFilter === cat
                    ? 'bg-brand text-canvas'
                    : 'text-ink-muted hover:text-ink'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="inline-flex items-center gap-1.5">
            {(
              [
                { id: 'All', label: 'All Stock' },
                { id: 'Low', label: 'Low Stock' },
                { id: 'Out', label: 'Out of Stock' },
              ] as { id: StockFilter; label: string }[]
            ).map((filter) => (
              <button
                key={filter.id}
                type="button"
                onClick={() => setStockFilter(filter.id)}
                className={`min-h-[40px] px-3 rounded-xl text-xs font-semibold border transition-colors whitespace-nowrap cursor-pointer ${
                  stockFilter === filter.id
                    ? 'border-brand bg-brand-soft text-brand'
                    : 'border-hairline bg-white text-ink-muted hover:text-ink'
                }`}
              >
                {filter.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Product Count Summary */}
      <div className="flex items-center justify-between gap-3 text-xs text-ink-muted">
        <span className="tabular-nums">
          Showing {filteredProducts.length} of {products.length} pieces
        </span>
        <Link
          to="/admin/add-product"
          className="font-semibold text-brand hover:underline whitespace-nowrap"
        >
          + Add another piece
        </Link>
      </div>

      {/* Product List */}
      <section className="rounded-2xl bg-white border border-hairline overflow-hidden">
        {filteredProducts.length === 0 ? (
          <div className="py-12 px-6 text-center">
            <p className="font-display text-2xl font-semibold text-ink">
              No matching pieces found
            </p>
            <p className="text-sm text-ink-muted mt-1">
              Clear your search or filter to see the rest of your boutique inventory.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearch('');
                setCategoryFilter('All');
                setStockFilter('All');
              }}
              className="mt-4 min-h-[44px] px-5 rounded-xl bg-brand text-canvas text-sm font-semibold cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="divide-y divide-hairline">
            {filteredProducts.map((product) => {
              const effectivePrice =
                product.discountPrice && product.discountPrice < product.price
                  ? product.discountPrice
                  : product.price;
              const isLow = product.inStock && product.stock <= LOW_STOCK_THRESHOLD;

              return (
                <article
                  key={product.id}
                  className="p-3.5 sm:px-5 sm:py-4 flex flex-col sm:flex-row sm:items-center gap-3.5 hover:bg-canvas/70 transition-colors"
                >
                  <div className="flex items-start sm:items-center gap-3.5 flex-1 min-w-0">
                    <div className="w-16 h-20 sm:w-14 sm:h-[72px] rounded-xl overflow-hidden bg-canvas-muted border border-hairline shrink-0">
                      <BoutiqueImage
                        src={product.images[0]}
                        alt={product.title}
                        fallbackLabel={product.category}
                        className="w-full h-full object-cover"
                      />
                    </div>

                    <div className="min-w-0 flex-1">
                      <h3 className="text-sm sm:text-base font-semibold text-ink leading-snug truncate">
                        {product.title}
                      </h3>
                      <p className="text-xs text-ink-muted mt-0.5 truncate">
                        {product.category} · {product.sizes.join(', ')} ·{' '}
                        <span className="font-mono tabular-nums">{product.sku}</span>
                      </p>

                      <div className="mt-1.5 flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
                        <span className="font-mono tabular-nums text-sm sm:text-base font-semibold text-ink">
                          {formatINR(effectivePrice)}
                        </span>
                        {product.discountPrice && product.discountPrice < product.price && (
                          <span className="font-mono tabular-nums text-xs text-ink-muted line-through">
                            {formatINR(product.price)}
                          </span>
                        )}
                        <span
                          className={`text-xs font-medium tabular-nums ${
                            !product.inStock
                              ? 'text-[#991B1B]'
                              : isLow
                                ? 'text-accent-deep'
                                : 'text-brand'
                          }`}
                        >
                          {!product.inStock
                            ? 'Out of stock'
                            : isLow
                              ? `Low · ${product.stock} left`
                              : `${product.stock} in stock`}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Quick Actions Row */}
                  <div className="flex items-center justify-between sm:justify-end gap-3 pt-2.5 sm:pt-0 border-t sm:border-t-0 border-canvas-muted shrink-0">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-medium text-ink-muted whitespace-nowrap">
                        {product.inStock ? 'In Stock' : 'Out'}
                      </span>
                      <ToggleSwitch
                        compact
                        checked={product.inStock}
                        onChange={() => toggleProductStock(product.id)}
                        label={`Toggle stock for ${product.title}`}
                      />
                    </div>

                    <button
                      type="button"
                      onClick={() => openEditor(product)}
                      className="min-h-[44px] px-3.5 rounded-xl border border-hairline bg-canvas hover:border-brand/45 text-xs font-semibold text-ink inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <Pencil className="w-3.5 h-3.5 text-brand" />
                      <span>Edit Price</span>
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Edit Price & Stock Bottom Sheet */}
      <BottomSheet
        open={editing !== null}
        onClose={() => setEditing(null)}
        title="Edit Price & Stock"
        subtitle={editing ? `${editing.title} · ${editing.sku}` : undefined}
      >
        {editing && (
          <div className="flex flex-col gap-4">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="edit-price"
                  className="block text-sm font-semibold text-ink mb-1.5"
                >
                  Regular Price (₹)
                </label>
                <input
                  id="edit-price"
                  type="number"
                  inputMode="numeric"
                  min={0}
                  value={editPrice}
                  onChange={(e) => setEditPrice(e.target.value)}
                  className="w-full min-h-[48px] px-3.5 rounded-xl border border-hairline bg-white font-mono tabular-nums text-base text-ink focus-visible:outline-2 focus-visible:outline-brand"
                />
              </div>

              <div>
                <label
                  htmlFor="edit-discount"
                  className="block text-sm font-semibold text-ink mb-1.5"
                >
                  Discount Price (₹)
                </label>
                <input
                  id="edit-discount"
                  type="number"
                  inputMode="numeric"
                  min={0}
                  value={editDiscount}
                  onChange={(e) => setEditDiscount(e.target.value)}
                  placeholder="Optional"
                  className="w-full min-h-[48px] px-3.5 rounded-xl border border-hairline bg-white font-mono tabular-nums text-base text-ink placeholder:text-[#8A918C] focus-visible:outline-2 focus-visible:outline-brand"
                />
              </div>
            </div>

            <div>
              <span className="block text-sm font-semibold text-ink mb-1.5">
                Stock Count
              </span>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setEditStock((s) => Math.max(0, s - 1))}
                  aria-label="Decrease stock"
                  className="min-h-[48px] min-w-[48px] rounded-xl border border-hairline bg-white flex items-center justify-center cursor-pointer"
                >
                  <Minus className="w-5 h-5" />
                </button>
                <input
                  type="number"
                  inputMode="numeric"
                  min={0}
                  value={editStock}
                  onChange={(e) => setEditStock(Math.max(0, Number(e.target.value) || 0))}
                  aria-label="Stock quantity"
                  className="flex-1 min-h-[48px] text-center rounded-xl border border-hairline bg-white font-mono tabular-nums text-lg font-semibold"
                />
                <button
                  type="button"
                  onClick={() => setEditStock((s) => s + 1)}
                  aria-label="Increase stock"
                  className="min-h-[48px] min-w-[48px] rounded-xl border border-hairline bg-white flex items-center justify-center cursor-pointer"
                >
                  <Plus className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <ToggleSwitch
                checked={editNewArrival}
                onChange={() => setEditNewArrival((v) => !v)}
                label="New Arrival"
              />
              <ToggleSwitch
                checked={editFeatured}
                onChange={() => setEditFeatured((v) => !v)}
                label="Featured"
              />
            </div>

            {editError && (
              <p role="alert" className="text-xs font-medium text-[#991B1B]">
                {editError}
              </p>
            )}

            <button
              type="button"
              onClick={handleSaveEdit}
              className="w-full min-h-[50px] rounded-xl bg-brand hover:bg-brand-hover text-canvas text-sm font-semibold cursor-pointer"
            >
              Save Changes
            </button>

            <div className="pt-2 border-t border-hairline flex items-center justify-between gap-3">
              {confirmDelete ? (
                <div className="w-full flex items-center justify-between gap-2">
                  <span className="text-xs text-[#991B1B] font-medium">
                    Remove this piece permanently?
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setConfirmDelete(false)}
                      className="min-h-[40px] px-3 rounded-lg text-xs font-semibold text-ink-muted cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={handleDelete}
                      className="min-h-[40px] px-3.5 rounded-lg bg-[#991B1B] text-white text-xs font-semibold cursor-pointer"
                    >
                      Confirm Delete
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmDelete(true)}
                  className="min-h-[44px] inline-flex items-center gap-1.5 text-xs font-semibold text-[#991B1B] hover:underline cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                  <span>Delete Product</span>
                </button>
              )}
            </div>
          </div>
        )}
      </BottomSheet>
    </div>
  );
}
