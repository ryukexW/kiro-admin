import type {
  Order,
  Product,
  User,
  DashboardStats,
  PaginatedResponse,
  OrderQueryParams,
  ProductQueryParams,
  UserQueryParams,
  CreateOrderPayload,
  UpdateOrderPayload,
  CreateProductPayload,
  UpdateProductPayload,
  CreateUserPayload,
  UpdateUserPayload,
} from '@/types';
import {
  getMockDashboardStats,
  getMockOrders,
  getMockOrderById,
  createMockOrder,
  updateMockOrder,
  getMockProducts,
  getMockProductById,
  createMockProduct,
  updateMockProduct,
  getMockUsers,
  getMockUserById,
  createMockUser,
  updateMockUser,
} from './mockData';

const BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL ?? '';
const USE_MOCK = process.env.NEXT_PUBLIC_USE_MOCK_API === 'true';

// ---------------------------------------------------------------------------
// Error class
// ---------------------------------------------------------------------------

export class ApiError extends Error {
  constructor(
    public readonly status: number,
    message: string,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

// ---------------------------------------------------------------------------
// Base request helper
// ---------------------------------------------------------------------------

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE_URL}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });

  if (!res.ok) {
    const message = await res.text().catch(() => res.statusText);
    throw new ApiError(res.status, message);
  }

  return res.json() as Promise<T>;
}

function toQueryString(params: Record<string, unknown>): string {
  const entries = Object.entries(params).filter(
    ([, v]) => v !== undefined && v !== null && v !== '',
  );
  if (entries.length === 0) return '';
  return '?' + new URLSearchParams(entries.map(([k, v]) => [k, String(v)])).toString();
}

// ---------------------------------------------------------------------------
// Dashboard
// ---------------------------------------------------------------------------

export async function getDashboardStats(): Promise<DashboardStats> {
  if (USE_MOCK) return getMockDashboardStats();
  return request<DashboardStats>('/api/dashboard/stats');
}

// ---------------------------------------------------------------------------
// Orders
// ---------------------------------------------------------------------------

export async function getOrders(
  params: OrderQueryParams = {},
): Promise<PaginatedResponse<Order>> {
  if (USE_MOCK) return getMockOrders(params);
  return request<PaginatedResponse<Order>>(`/api/orders${toQueryString(params)}`);
}

export async function getOrderById(id: string): Promise<Order> {
  if (USE_MOCK) return getMockOrderById(id);
  return request<Order>(`/api/orders/${id}`);
}

export async function createOrder(data: CreateOrderPayload): Promise<Order> {
  if (USE_MOCK) return createMockOrder(data);
  return request<Order>('/api/orders', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export async function updateOrder(id: string, data: UpdateOrderPayload): Promise<Order> {
  if (USE_MOCK) return updateMockOrder(id, data);
  return request<Order>(`/api/orders/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(data),
  });
}

// ---------------------------------------------------------------------------
// Products
// ---------------------------------------------------------------------------

export async function getProducts(
  params: ProductQueryParams = {},
): Promise<PaginatedResponse<Product>> {
  if (USE_MOCK) return getMockProducts(params);
  return request<PaginatedResponse<Product>>(`/api/products${toQueryString(params)}`);
}

export async function getProductById(id: string): Promise<Product> {
  if (USE_MOCK) return getMockProductById(id);
  return request<Product>(`/api/products/${id}`);
}

export async function createProduct(data: CreateProductPayload): Promise<Product> {
  if (USE_MOCK) return createMockProduct(data);
  return request<Product>('/api/products', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export async function updateProduct(id: string, data: UpdateProductPayload): Promise<Product> {
  if (USE_MOCK) return updateMockProduct(id, data);
  return request<Product>(`/api/products/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(data),
  });
}

// ---------------------------------------------------------------------------
// Users
// ---------------------------------------------------------------------------

export async function getUsers(
  params: UserQueryParams = {},
): Promise<PaginatedResponse<User>> {
  if (USE_MOCK) return getMockUsers(params);
  return request<PaginatedResponse<User>>(`/api/users${toQueryString(params)}`);
}

export async function getUserById(id: string): Promise<User> {
  if (USE_MOCK) return getMockUserById(id);
  return request<User>(`/api/users/${id}`);
}

export async function createUser(data: CreateUserPayload): Promise<User> {
  if (USE_MOCK) return createMockUser(data);
  return request<User>('/api/users', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export async function updateUser(id: string, data: UpdateUserPayload): Promise<User> {
  if (USE_MOCK) return updateMockUser(id, data);
  return request<User>(`/api/users/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(data),
  });
}
