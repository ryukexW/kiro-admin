'use client';

import type { Order } from '@/types';

interface OrderDetailsProps {
  order: Order;
}

export function OrderDetails({ order }: OrderDetailsProps) {
  const { lineItems, shippingAddress: addr, paymentStatus } = order;

  return (
    <div className="space-y-5 text-sm text-gray-700">
      {/* Payment status */}
      <div className="flex items-center justify-between rounded-md bg-gray-50 px-4 py-2">
        <span className="font-medium text-gray-500">Payment Status</span>
        <span className="font-semibold capitalize">{paymentStatus}</span>
      </div>

      {/* Shipping address */}
      <section>
        <h3 className="mb-1 font-semibold text-gray-900">Shipping Address</h3>
        <p>{addr.street}</p>
        <p>{addr.city}, {addr.state} {addr.zip}</p>
        <p>{addr.country}</p>
      </section>

      {/* Line items */}
      <section>
        <h3 className="mb-2 font-semibold text-gray-900">Line Items</h3>
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-gray-200 text-gray-500">
              <th className="pb-1 pr-3 font-medium">Product</th>
              <th className="pb-1 pr-3 font-medium text-right">Qty</th>
              <th className="pb-1 pr-3 font-medium text-right">Unit Price</th>
              <th className="pb-1 font-medium text-right">Subtotal</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {lineItems.map((item, i) => (
              <tr key={i}>
                <td className="py-1.5 pr-3">{item.name}</td>
                <td className="py-1.5 pr-3 text-right">{item.quantity}</td>
                <td className="py-1.5 pr-3 text-right">${item.unitPrice.toFixed(2)}</td>
                <td className="py-1.5 text-right">${item.subtotal.toFixed(2)}</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr className="border-t border-gray-200 font-semibold">
              <td colSpan={3} className="pt-2 pr-3 text-right text-gray-700">Total</td>
              <td className="pt-2 text-right">${order.totalAmount.toFixed(2)}</td>
            </tr>
          </tfoot>
        </table>
      </section>
    </div>
  );
}
