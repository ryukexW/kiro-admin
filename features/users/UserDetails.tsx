'use client';

import type { User, Order } from '@/types';

const ROLE_STYLES: Record<User['role'], string> = {
  admin: 'bg-purple-100 text-purple-800',
  staff: 'bg-blue-100 text-blue-800',
  customer: 'bg-gray-100 text-gray-700',
};

interface UserDetailsProps {
  user: User;
  orderHistory?: Order[];
}

export function UserDetails({ user, orderHistory = [] }: UserDetailsProps) {
  const totalSpent = orderHistory
    .filter((o) => o.status !== 'cancelled')
    .reduce((sum, o) => sum + o.totalAmount, 0);

  return (
    <div className="space-y-5 text-sm text-gray-700">
      {/* Contact details */}
      <section className="rounded-md bg-gray-50 px-4 py-3 space-y-2">
        <h3 className="font-semibold text-gray-900">Contact Details</h3>
        <div className="flex items-center justify-between">
          <span className="text-gray-500">Name</span>
          <span className="font-medium">{user.name}</span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-gray-500">Email</span>
          <span className="font-medium">{user.email}</span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-gray-500">Role</span>
          <span className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium capitalize ${ROLE_STYLES[user.role]}`}>
            {user.role}
          </span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-gray-500">Member Since</span>
          <span className="font-medium">{new Date(user.createdAt).toLocaleDateString()}</span>
        </div>
      </section>

      {/* Order history summary */}
      <section>
        <h3 className="mb-2 font-semibold text-gray-900">Order History</h3>
        {orderHistory.length === 0 ? (
          <p className="text-gray-400 italic">No orders found.</p>
        ) : (
          <>
            <div className="mb-3 grid grid-cols-2 gap-3">
              <div className="rounded-md border border-gray-200 px-3 py-2 text-center">
                <p className="text-lg font-semibold text-gray-900">{orderHistory.length}</p>
                <p className="text-xs text-gray-500">Total Orders</p>
              </div>
              <div className="rounded-md border border-gray-200 px-3 py-2 text-center">
                <p className="text-lg font-semibold text-gray-900">
                  ${totalSpent.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </p>
                <p className="text-xs text-gray-500">Total Spent</p>
              </div>
            </div>
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-gray-200 text-gray-500">
                  <th className="pb-1 pr-3 font-medium">Order ID</th>
                  <th className="pb-1 pr-3 font-medium">Status</th>
                  <th className="pb-1 pr-3 font-medium">Date</th>
                  <th className="pb-1 font-medium text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {orderHistory.map((order) => (
                  <tr key={order.id}>
                    <td className="py-1.5 pr-3 font-mono">{order.id}</td>
                    <td className="py-1.5 pr-3 capitalize">{order.status}</td>
                    <td className="py-1.5 pr-3">{new Date(order.createdAt).toLocaleDateString()}</td>
                    <td className="py-1.5 text-right">${order.totalAmount.toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </>
        )}
      </section>
    </div>
  );
}
