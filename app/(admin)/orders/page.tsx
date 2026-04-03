'use client';

import { useCallback, useEffect, useState } from 'react';
import { useOrdersStore } from '@/store/ordersStore';
import { SearchBar } from '@/components/ui/SearchBar';
import { Pagination } from '@/components/ui/Pagination';
import { Modal } from '@/components/ui/Modal';
import { OrdersTable } from '@/features/orders/OrdersTable';
import { OrderDetails } from '@/features/orders/OrderDetails';
import { OrderForm } from '@/features/orders/OrderForm';
import type { Order, OrderQueryParams } from '@/types';
import type { CreateOrderFormValues } from '@/types/schemas';

const STATUS_OPTIONS: { value: string; label: string }[] = [
  { value: '', label: 'All Statuses' },
  { value: 'pending', label: 'Pending' },
  { value: 'processing', label: 'Processing' },
  { value: 'shipped', label: 'Shipped' },
  { value: 'delivered', label: 'Delivered' },
  { value: 'cancelled', label: 'Cancelled' },
];

const PAGE_LIMIT = 10;

export default function OrdersPage() {
  const { orders, loading, error, totalPages, page, fetchOrders, createOrder, updateOrder } =
    useOrdersStore();

  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [currentPage, setCurrentPage] = useState(1);

  // Modal state
  const [viewOrder, setViewOrder] = useState<Order | null>(null);
  const [editOrder, setEditOrder] = useState<Order | null>(null);
  const [showCreate, setShowCreate] = useState(false);

  const load = useCallback(
    (params: OrderQueryParams) => {
      fetchOrders(params);
    },
    [fetchOrders],
  );

  useEffect(() => {
    load({
      page: currentPage,
      limit: PAGE_LIMIT,
      status: (status as Order['status']) || undefined,
      startDate: startDate || undefined,
      endDate: endDate || undefined,
    });
  }, [load, currentPage, status, startDate, endDate]);

  // Client-side search filter (300ms debounce handled inside SearchBar)
  const displayed = search
    ? orders.filter(
        (o) =>
          o.id.toLowerCase().includes(search.toLowerCase()) ||
          o.customerName.toLowerCase().includes(search.toLowerCase()),
      )
    : orders;

  function handleAction(action: string, order: Order) {
    if (action === 'view') setViewOrder(order);
    if (action === 'edit') setEditOrder(order);
  }

  async function handleCreate(data: CreateOrderFormValues) {
    await createOrder(data);
    setShowCreate(false);
    load({ page: currentPage, limit: PAGE_LIMIT });
  }

  async function handleEdit(data: CreateOrderFormValues) {
    if (!editOrder) return;
    await updateOrder(editOrder.id, data);
    setEditOrder(null);
    load({ page: currentPage, limit: PAGE_LIMIT });
  }

  return (
    <main className="min-h-screen bg-gray-50 p-6 lg:p-8">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-semibold text-gray-900">Orders</h1>
        <button
          onClick={() => setShowCreate(true)}
          className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
        >
          + Create Order
        </button>
      </div>

      {/* Filters */}
      <div className="mb-4 flex flex-wrap gap-3">
        <div className="w-64">
          <SearchBar onSearch={setSearch} placeholder="Search by ID or customer…" />
        </div>

        <select
          value={status}
          onChange={(e) => { setStatus(e.target.value); setCurrentPage(1); }}
          className="rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          aria-label="Filter by status"
        >
          {STATUS_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>{opt.label}</option>
          ))}
        </select>

        <div className="flex items-center gap-2">
          <label className="text-sm text-gray-600">From</label>
          <input
            type="date"
            value={startDate}
            onChange={(e) => { setStartDate(e.target.value); setCurrentPage(1); }}
            className="rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            aria-label="Start date"
          />
        </div>

        <div className="flex items-center gap-2">
          <label className="text-sm text-gray-600">To</label>
          <input
            type="date"
            value={endDate}
            onChange={(e) => { setEndDate(e.target.value); setCurrentPage(1); }}
            className="rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            aria-label="End date"
          />
        </div>
      </div>

      {error && (
        <p className="mb-4 rounded-md bg-red-50 px-4 py-2 text-sm text-red-600">{error}</p>
      )}

      <OrdersTable orders={displayed} isLoading={loading} onAction={handleAction} />

      <Pagination
        currentPage={currentPage}
        totalPages={totalPages}
        onPageChange={setCurrentPage}
      />

      {/* View Details Modal */}
      <Modal
        isOpen={!!viewOrder}
        onClose={() => setViewOrder(null)}
        title={`Order ${viewOrder?.id ?? ''}`}
      >
        {viewOrder && <OrderDetails order={viewOrder} />}
      </Modal>

      {/* Edit Modal */}
      <Modal
        isOpen={!!editOrder}
        onClose={() => setEditOrder(null)}
        title="Edit Order"
      >
        {editOrder && (
          <OrderForm
            order={editOrder}
            onSubmit={handleEdit}
            onCancel={() => setEditOrder(null)}
          />
        )}
      </Modal>

      {/* Create Modal */}
      <Modal
        isOpen={showCreate}
        onClose={() => setShowCreate(false)}
        title="Create Order"
      >
        <OrderForm
          onSubmit={handleCreate}
          onCancel={() => setShowCreate(false)}
        />
      </Modal>
    </main>
  );
}
