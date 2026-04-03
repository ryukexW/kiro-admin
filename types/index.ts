// Core entity interfaces

export interface LineItem {
  productId: string;
  name: string;
  quantity: number;
  unitPrice: number;
  subtotal: number;
}

export interface Address {
  street: string;
  city: string;
  state: string;
  zip: string;
  country: string;
}

export interface Order {
  id: string;
  customerName: string;
  status: 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
  totalAmount: number;
  createdAt: string;
  lineItems: LineItem[];
  shippingAddress: Address;
  paymentStatus: string;
}

export interface Product {
  id: string;
  name: string;
  sku: string;
  category: string;
  price: number;
  stock: number;
  status: 'active' | 'inactive';
  images: string[];
  description: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'staff' | 'customer';
  createdAt: string;
}

export interface DashboardStats {
  totalRevenue: number;
  totalNewUsers: number;
  totalOrders: number;
  averageOrderValue: number;
  dailyRevenue: { date: string; revenue: number }[];
  ordersByStatus: { status: string; count: number }[];
}

// Generic paginated response

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

// Query param types

export interface OrderQueryParams {
  page?: number;
  limit?: number;
  status?: Order['status'];
  startDate?: string;
  endDate?: string;
}

export interface ProductQueryParams {
  page?: number;
  limit?: number;
  category?: string;
  minPrice?: number;
  maxPrice?: number;
}

export interface UserQueryParams {
  page?: number;
  limit?: number;
  role?: User['role'];
  startDate?: string;
  endDate?: string;
}

// Payload types

export interface CreateOrderPayload {
  customerName: string;
  status: Order['status'];
  totalAmount: number;
  lineItems: LineItem[];
  shippingAddress: Address;
  paymentStatus: string;
}

export type UpdateOrderPayload = Partial<CreateOrderPayload>;

export interface CreateProductPayload {
  name: string;
  sku: string;
  category: string;
  price: number;
  stock: number;
  status: Product['status'];
  images: string[];
  description: string;
}

export type UpdateProductPayload = Partial<CreateProductPayload>;

export interface CreateUserPayload {
  name: string;
  email: string;
  role: User['role'];
}

export type UpdateUserPayload = Partial<CreateUserPayload>;
