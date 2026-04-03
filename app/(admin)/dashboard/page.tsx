import { getDashboardStats } from '@/services/api';
import { DashboardStatsCards } from '@/features/dashboard/DashboardStats';
import { RevenueChart } from '@/features/dashboard/RevenueChart';
import { OrderStatusChart } from '@/features/dashboard/OrderStatusChart';
import { DashboardRetry } from '@/features/dashboard/DashboardRetry';

export default async function DashboardPage() {
  let stats = null;
  let errorMessage: string | null = null;

  try {
    stats = await getDashboardStats();
  } catch (e) {
    errorMessage = (e as Error).message ?? 'Failed to load dashboard data.';
  }

  if (errorMessage) {
    return <DashboardRetry message={errorMessage} />;
  }

  return (
    <main className="min-h-screen bg-gray-50 p-6 lg:p-8">
      <h1 className="mb-6 text-2xl font-semibold text-gray-900">Dashboard</h1>

      <div className="space-y-6">
        <DashboardStatsCards stats={stats} isLoading={false} />

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <RevenueChart data={stats?.dailyRevenue ?? []} isLoading={false} />
          <OrderStatusChart data={stats?.ordersByStatus ?? []} isLoading={false} />
        </div>
      </div>
    </main>
  );
}
