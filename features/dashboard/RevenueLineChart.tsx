'use client';

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import type { DashboardStats } from '@/types';

interface Props {
  data: DashboardStats['dailyRevenue'];
}

export default function RevenueLineChart({ data }: Props) {
  return (
    <ResponsiveContainer width="100%" height={256}>
      <LineChart data={data} margin={{ top: 4, right: 16, left: 0, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
        <XAxis
          dataKey="date"
          tick={{ fontSize: 12 }}
          tickFormatter={(v: string) => v.slice(5)} // show MM-DD
        />
        <YAxis
          tick={{ fontSize: 12 }}
          tickFormatter={(v: number) => `$${v.toLocaleString()}`}
          width={70}
        />
        <Tooltip formatter={(v: number) => [`$${v.toLocaleString()}`, 'Revenue']} />
        <Line
          type="monotone"
          dataKey="revenue"
          stroke="#6366f1"
          strokeWidth={2}
          dot={false}
          activeDot={{ r: 4 }}
        />
      </LineChart>
    </ResponsiveContainer>
  );
}
