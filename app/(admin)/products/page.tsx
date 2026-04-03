'use client';

import { useCallback, useEffect, useState } from 'react';
import { useProductsStore } from '@/store/productsStore';
import { SearchBar } from '@/components/ui/SearchBar';
import { Pagination } from '@/components/ui/Pagination';
import { Modal } from '@/components/ui/Modal';
import { ProductsTable } from '@/features/products/ProductsTable';
import { ProductDetails } from '@/features/products/ProductDetails';
import { ProductForm } from '@/features/products/ProductForm';
import type { Product, ProductQueryParams } from '@/types';
import type { CreateProductFormValues } from '@/types/schemas';

const CATEGORY_OPTIONS = [
  { value: '', label: 'All Categories' },
  { value: 'tops', label: 'Tops' },
  { value: 'bottoms', label: 'Bottoms' },
  { value: 'dresses', label: 'Dresses' },
  { value: 'outerwear', label: 'Outerwear' },
  { value: 'accessories', label: 'Accessories' },
  { value: 'footwear', label: 'Footwear' },
];

const PAGE_LIMIT = 10;

export default function ProductsPage() {
  const { products, loading, error, totalPages, fetchProducts, createProduct, updateProduct } =
    useProductsStore();

  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [currentPage, setCurrentPage] = useState(1);

  // Modal state
  const [viewProduct, setViewProduct] = useState<Product | null>(null);
  const [editProduct, setEditProduct] = useState<Product | null>(null);
  const [showCreate, setShowCreate] = useState(false);

  const load = useCallback(
    (params: ProductQueryParams) => {
      fetchProducts(params);
    },
    [fetchProducts],
  );

  useEffect(() => {
    load({
      page: currentPage,
      limit: PAGE_LIMIT,
      category: category || undefined,
      minPrice: minPrice ? Number(minPrice) : undefined,
      maxPrice: maxPrice ? Number(maxPrice) : undefined,
    });
  }, [load, currentPage, category, minPrice, maxPrice]);

  // Client-side search filter (300ms debounce handled inside SearchBar)
  const displayed = search
    ? products.filter(
        (p) =>
          p.name.toLowerCase().includes(search.toLowerCase()) ||
          p.sku.toLowerCase().includes(search.toLowerCase()),
      )
    : products;

  function handleAction(action: string, product: Product) {
    if (action === 'view') setViewProduct(product);
    if (action === 'edit') setEditProduct(product);
  }

  async function handleCreate(data: CreateProductFormValues) {
    await createProduct(data);
    setShowCreate(false);
    load({ page: currentPage, limit: PAGE_LIMIT });
  }

  async function handleEdit(data: CreateProductFormValues) {
    if (!editProduct) return;
    await updateProduct(editProduct.id, data);
    setEditProduct(null);
    load({ page: currentPage, limit: PAGE_LIMIT });
  }

  return (
    <main className="min-h-screen bg-gray-50 p-6 lg:p-8">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-semibold text-gray-900">Products</h1>
        <button
          onClick={() => setShowCreate(true)}
          className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
        >
          + Create Product
        </button>
      </div>

      {/* Filters */}
      <div className="mb-4 flex flex-wrap gap-3">
        <div className="w-64">
          <SearchBar onSearch={setSearch} placeholder="Search by name or SKU…" />
        </div>

        <select
          value={category}
          onChange={(e) => { setCategory(e.target.value); setCurrentPage(1); }}
          className="rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          aria-label="Filter by category"
        >
          {CATEGORY_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>{opt.label}</option>
          ))}
        </select>

        <div className="flex items-center gap-2">
          <label className="text-sm text-gray-600">Min $</label>
          <input
            type="number"
            min={0}
            value={minPrice}
            onChange={(e) => { setMinPrice(e.target.value); setCurrentPage(1); }}
            placeholder="0"
            className="w-24 rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            aria-label="Minimum price"
          />
        </div>

        <div className="flex items-center gap-2">
          <label className="text-sm text-gray-600">Max $</label>
          <input
            type="number"
            min={0}
            value={maxPrice}
            onChange={(e) => { setMaxPrice(e.target.value); setCurrentPage(1); }}
            placeholder="Any"
            className="w-24 rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            aria-label="Maximum price"
          />
        </div>
      </div>

      {error && (
        <p className="mb-4 rounded-md bg-red-50 px-4 py-2 text-sm text-red-600">{error}</p>
      )}

      <ProductsTable products={displayed} isLoading={loading} onAction={handleAction} />

      <Pagination
        currentPage={currentPage}
        totalPages={totalPages}
        onPageChange={setCurrentPage}
      />

      {/* View Details Modal */}
      <Modal
        isOpen={!!viewProduct}
        onClose={() => setViewProduct(null)}
        title={viewProduct?.name ?? ''}
      >
        {viewProduct && <ProductDetails product={viewProduct} />}
      </Modal>

      {/* Edit Modal */}
      <Modal
        isOpen={!!editProduct}
        onClose={() => setEditProduct(null)}
        title="Edit Product"
      >
        {editProduct && (
          <ProductForm
            product={editProduct}
            onSubmit={handleEdit}
            onCancel={() => setEditProduct(null)}
          />
        )}
      </Modal>

      {/* Create Modal */}
      <Modal
        isOpen={showCreate}
        onClose={() => setShowCreate(false)}
        title="Create Product"
      >
        <ProductForm
          onSubmit={handleCreate}
          onCancel={() => setShowCreate(false)}
        />
      </Modal>
    </main>
  );
}
