'use client';

import { useCallback, useEffect, useState } from 'react';
import { useUsersStore } from '@/store/usersStore';
import { SearchBar } from '@/components/ui/SearchBar';
import { Pagination } from '@/components/ui/Pagination';
import { Modal } from '@/components/ui/Modal';
import { UsersTable } from '@/features/users/UsersTable';
import { UserDetails } from '@/features/users/UserDetails';
import { UserForm } from '@/features/users/UserForm';
import type { User, UserQueryParams, Order } from '@/types';
import type { CreateUserFormValues } from '@/types/schemas';

const ROLE_OPTIONS: { value: string; label: string }[] = [
  { value: '', label: 'All Roles' },
  { value: 'admin', label: 'Admin' },
  { value: 'staff', label: 'Staff' },
  { value: 'customer', label: 'Customer' },
];

const PAGE_LIMIT = 10;

export default function UsersPage() {
  const { users, loading, error, totalPages, fetchUsers, createUser, updateUser } =
    useUsersStore();

  const [search, setSearch] = useState('');
  const [role, setRole] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [currentPage, setCurrentPage] = useState(1);

  // Modal state
  const [viewUser, setViewUser] = useState<User | null>(null);
  const [editUser, setEditUser] = useState<User | null>(null);
  const [showCreate, setShowCreate] = useState(false);

  const load = useCallback(
    (params: UserQueryParams) => {
      fetchUsers(params);
    },
    [fetchUsers],
  );

  useEffect(() => {
    load({
      page: currentPage,
      limit: PAGE_LIMIT,
      role: (role as User['role']) || undefined,
      startDate: startDate || undefined,
      endDate: endDate || undefined,
    });
  }, [load, currentPage, role, startDate, endDate]);

  // Client-side search filter (300ms debounce handled inside SearchBar)
  const displayed = search
    ? users.filter(
        (u) =>
          u.name.toLowerCase().includes(search.toLowerCase()) ||
          u.email.toLowerCase().includes(search.toLowerCase()),
      )
    : users;

  function handleAction(action: string, user: User) {
    if (action === 'view') setViewUser(user);
    if (action === 'edit') setEditUser(user);
  }

  async function handleCreate(data: CreateUserFormValues) {
    await createUser(data);
    setShowCreate(false);
    load({ page: currentPage, limit: PAGE_LIMIT });
  }

  async function handleEdit(data: CreateUserFormValues) {
    if (!editUser) return;
    await updateUser(editUser.id, data);
    setEditUser(null);
    load({ page: currentPage, limit: PAGE_LIMIT });
  }

  // Derive a simple order history from mock data for the viewed user
  // In a real app this would be fetched from the API
  const viewUserOrders: Order[] = [];

  return (
    <main className="min-h-screen bg-gray-50 p-6 lg:p-8">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-semibold text-gray-900">Users</h1>
        <button
          onClick={() => setShowCreate(true)}
          className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
        >
          + Create User
        </button>
      </div>

      {/* Filters */}
      <div className="mb-4 flex flex-wrap gap-3">
        <div className="w-64">
          <SearchBar onSearch={setSearch} placeholder="Search by name or email…" />
        </div>

        <select
          value={role}
          onChange={(e) => { setRole(e.target.value); setCurrentPage(1); }}
          className="rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          aria-label="Filter by role"
        >
          {ROLE_OPTIONS.map((opt) => (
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

      <UsersTable users={displayed} isLoading={loading} onAction={handleAction} />

      <Pagination
        currentPage={currentPage}
        totalPages={totalPages}
        onPageChange={setCurrentPage}
      />

      {/* View Details Modal */}
      <Modal
        isOpen={!!viewUser}
        onClose={() => setViewUser(null)}
        title={viewUser?.name ?? 'User Details'}
      >
        {viewUser && <UserDetails user={viewUser} orderHistory={viewUserOrders} />}
      </Modal>

      {/* Edit Modal */}
      <Modal
        isOpen={!!editUser}
        onClose={() => setEditUser(null)}
        title="Edit User"
      >
        {editUser && (
          <UserForm
            user={editUser}
            onSubmit={handleEdit}
            onCancel={() => setEditUser(null)}
          />
        )}
      </Modal>

      {/* Create Modal */}
      <Modal
        isOpen={showCreate}
        onClose={() => setShowCreate(false)}
        title="Create User"
      >
        <UserForm
          onSubmit={handleCreate}
          onCancel={() => setShowCreate(false)}
        />
      </Modal>
    </main>
  );
}
