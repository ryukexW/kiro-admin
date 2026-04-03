'use client';

import { DataTable, type Column } from '@/components/ui/DataTable';
import type { Order } from '@/types';

const STATUS_STYLES: Record<Order['status'], string> = {
  pending: 'bg-yellow-100 text-yellow-800',
  processing: 'bg-blue-100 text-blue-800',
  shipped: 'bg-indigo-100 text-indigo-800',
  delivered: 'bg-green-100 text-green-800',
  cancelled: 'bg-red-100 text-red-800',
};

const columns: Column<Order>[] = [
  { key: 'id', label: 'Order ID' },
  { key: 'customerName', label: 'Customer Name' },
  {
    key: 'status',
    label: 'Status',
    render: (value) => {
      const status = value as Order['status'];
      return (
        <span className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium capitalize ${STATUS_STYLES[status]}`}>
          {status}
        </span>
      );
    },
  },
  {
    key: 'totalAmount',
    label: 'Total Amount',
    render: (value) =>
      `$${(value as number).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
  },
  {
    key: 'createdAt',
    label: 'Created Date',
    render: (value) => new Date(value as string).toLocaleDateString(),
  },
];

interface OrdersTableProps {
  orders: Order[];
  isLoading?: boolean;
  onAction: (action: string, order: Order) => void;
}

export function OrdersTable({ orders, isLoading, onAction }: OrdersTableProps) {
  return (
    <DataTable<Order>
      columns={columns}
      data={orders as unknown as Order & Record<string, unknown>[]}
      isLoading={isLoading}
      onRowAction={(action, row) => onAction(action, row as unknown as Order)}
    />
  );
}
