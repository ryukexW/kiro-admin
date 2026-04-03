'use client';

import type { Product } from '@/types';

interface ProductDetailsProps {
  product: Product;
}

export function ProductDetails({ product }: ProductDetailsProps) {
  const { images, description, stock, status, sku, category, price } = product;

  return (
    <div className="space-y-5 text-sm text-gray-700">
      {/* Images */}
      {images.length > 0 && (
        <section>
          <h3 className="mb-2 font-semibold text-gray-900">Images</h3>
          <div className="flex flex-wrap gap-2">
            {images.map((src, i) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                key={i}
                src={src}
                alt={`${product.name} image ${i + 1}`}
                className="h-24 w-24 rounded-md border border-gray-200 object-cover"
              />
            ))}
          </div>
        </section>
      )}

      {/* Description */}
      <section>
        <h3 className="mb-1 font-semibold text-gray-900">Description</h3>
        <p className="text-gray-600">{description || '—'}</p>
      </section>

      {/* Inventory breakdown */}
      <section>
        <h3 className="mb-2 font-semibold text-gray-900">Inventory</h3>
        <dl className="grid grid-cols-2 gap-x-4 gap-y-2 rounded-md bg-gray-50 px-4 py-3">
          <dt className="font-medium text-gray-500">SKU</dt>
          <dd>{sku}</dd>
          <dt className="font-medium text-gray-500">Category</dt>
          <dd className="capitalize">{category}</dd>
          <dt className="font-medium text-gray-500">Price</dt>
          <dd>${price.toFixed(2)}</dd>
          <dt className="font-medium text-gray-500">Stock</dt>
          <dd>{stock}</dd>
          <dt className="font-medium text-gray-500">Status</dt>
          <dd>
            <span
              className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium capitalize ${
                status === 'active' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-600'
              }`}
            >
              {status}
            </span>
          </dd>
        </dl>
      </section>
    </div>
  );
}
