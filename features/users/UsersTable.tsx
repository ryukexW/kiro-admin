'use client';

import { DataTable, type Column } from '@/components/ui/DataTable';
import type { User } from '@/types';

const ROLE_STYLES: Record<User['role'], string> = {
  admin: 'bg-purple-100 text-purple-800',
  staff: 'bg-blue-100 text-blue-800',
  customer: 'bg-gray-100 text-gray-700',
};

const columns: Column<User>[] = [
  { key: 'id', label: 'User ID' },
  { key: 'name', label: 'Name' },
  { key: 'email', label: 'Email' },
  {
    key: 'role',
    label: 'Role',
    render: (value) => {
      const role = value as User['role'];
      return (
        <span className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium capitalize ${ROLE_STYLES[role]}`}>
          {role}
        </span>
      );
    },
  },
  {
    key: 'createdAt',
    label: 'Created Date',
    render: (value) => new Date(value as string).toLocaleDateString(),
  },
];

interface UsersTableProps {
  users: User[];
  isLoading?: boolean;
  onAction: (action: string, user: User) => void;
}

export function UsersTable({ users, isLoading, onAction }: UsersTableProps) {
  return (
    <DataTable<User>
      columns={columns}
      data={users as unknown as User & Record<string, unknown>[]}
      isLoading={isLoading}
      onRowAction={(action, row) => onAction(action, row as unknown as User)}
    />
  );
}
