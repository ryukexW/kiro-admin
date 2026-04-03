'use client';

import { DataTable, type Column } from '@/components/ui/DataTable';
import type { Product } from '@/types';

const STATUS_STYLES: Record<Product['status'], string> = {
  active: 'bg-green-100 text-green-800',
  inactive: 'bg-gray-100 text-gray-600',
};

const columns: Column<Product>[] = [
  { key: 'id', label: 'Product ID' },
  { key: 'name', label: 'Name' },
  { key: 'category', label: 'Category' },
  {
    key: 'price',
    label: 'Price',
    render: (value) =>
      `$${(value as number).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
  },
  { key: 'stock', label: 'Stock' },
  {
    key: 'status',
    label: 'Status',
    render: (value) => {
      const status = value as Product['status'];
      return (
        <span className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium capitalize ${STATUS_STYLES[status]}`}>
          {status}
        </span>
      );
    },
  },
];

interface ProductsTableProps {
  products: Product[];
  isLoading?: boolean;
  onAction: (action: string, product: Product) => void;
}

export function ProductsTable({ products, isLoading, onAction }: ProductsTableProps) {
  return (
    <DataTable<Product>
      columns={columns}
      data={products as unknown as Product & Record<string, unknown>[]}
      isLoading={isLoading}
      onRowAction={(action, row) => onAction(action, row as unknown as Product)}
    />
  );
}
