'use client';

import dynamic from 'next/dynamic';
import type { DashboardStats } from '@/types';
import { Skeleton } from '@/components/ui/Skeleton';

// Inner chart — must be a separate client component for ssr:false to work
const RevenueLineChart = dynamic(() => import('./RevenueLineChart'), {
  ssr: false,
  loading: () => <Skeleton className="h-64 w-full" />,
});

interface RevenueChartProps {
  data: DashboardStats['dailyRevenue'];
  isLoading: boolean;
}

export function RevenueChart({ data, isLoading }: RevenueChartProps) {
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
      <h2 className="mb-4 text-base font-semibold text-gray-700">Daily Revenue (Last 30 Days)</h2>
      <RevenueLineChart data={data} />
    </div>
  );
}
