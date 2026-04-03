'use client';

import dynamic from 'next/dynamic';
import type { DashboardStats } from '@/types';
import { Skeleton } from '@/components/ui/Skeleton';

const OrderStatusBarChart = dynamic(() => import('./OrderStatusBarChart'), {
  ssr: false,
  loading: () => <Skeleton className="h-64 w-full" />,
});

interface OrderStatusChartProps {
  data: DashboardStats['ordersByStatus'];
  isLoading: boolean;
}

export function OrderStatusChart({ data, isLoading }: OrderStatusChartProps) {
  if (isLoading) {
    return (
      <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
        <Skeleton className="h-5 w-40 mb-4" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  return (
    <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
      <h2 className="mb-4 text-base font-semibold text-gray-700">Orders by Status</h2>
      <OrderStatusBarChart data={data} />
    </div>
  );
}
