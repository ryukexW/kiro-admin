# Design Document

## Overview

A modular Admin Dashboard for a fashion e-commerce store built with Next.js (App Router), TypeScript, TailwindCSS, React Hook Form, and Zod. The architecture separates concerns into feature slices, a shared component library, a centralized API service layer, and Zustand-based global state management.

## Architecture

### Folder Structure

```
app/
  (admin)/
    dashboard/page.tsx
    orders/page.tsx
    products/page.tsx
    users/page.tsx
  layout.tsx
components/
  ui/
    DataTable.tsx
    Modal.tsx
    TextInput.tsx
    SelectInput.tsx
    DatePicker.tsx
    Pagination.tsx
    SearchBar.tsx
    Skeleton.tsx
features/
  dashboard/
    DashboardStats.tsx
    RevenueChart.tsx
    OrderStatusChart.tsx
  orders/
    OrdersTable.tsx
    OrderForm.tsx
    OrderDetails.tsx
  products/
    ProductsTable.tsx
    ProductForm.tsx
    ProductDetails.tsx
  users/
    UsersTable.tsx
    UserForm.tsx
    UserDetails.tsx
services/
  api.ts
  mockData.ts
store/
  ordersStore.ts
  productsStore.ts
  usersStore.ts
  dashboardStore.ts
hooks/
  useDebounce.ts
types/
  index.ts
utils/
  formatters.ts
.env.local.example
```

### Technology Stack

- Next.js 14 (App Router) with TypeScript
- TailwindCSS for styling
- React Hook Form + Zod for form validation
- Zustand for global state management
- Recharts for data visualization (dynamically imported)
- TanStack Virtual for windowed table rendering

## Component Design

### DataTable

```typescript
interface Column<T> {
  key: keyof T | string;
  label: string;
  render?: (value: unknown, row: T) => React.ReactNode;
}

interface DataTableProps<T> {
  columns: Column<T>[];
  data: T[];
  isLoading?: boolean;
  onRowAction?: (action: string, row: T) => void;
  useVirtualization?: boolean; // enabled when data.length > 100
}
```

### Modal

```typescript
interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
}
// Focus trap implemented via focus-trap-react or manual tabIndex management
```

### Form Inputs

```typescript
interface InputProps {
  name: string;
  label: string;
  error?: string;
  register: UseFormRegister<FieldValues>;
}
```

### Pagination

```typescript
interface PaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}
```

### SearchBar

```typescript
interface SearchBarProps {
  onSearch: (query: string) => void;
  placeholder?: string;
}
// Debounces input by 300ms before invoking onSearch
```

## API Service Layer

```typescript
// services/api.ts

const BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL;
const USE_MOCK = process.env.NEXT_PUBLIC_USE_MOCK_API === 'true';

class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE_URL}${path}`, options);
  if (!res.ok) throw new ApiError(res.status, await res.text());
  return res.json();
}

// Typed functions per resource
export const getDashboardStats = (): Promise<DashboardStats> => ...
export const getOrders = (params: OrderQueryParams): Promise<PaginatedResponse<Order>> => ...
export const getOrderById = (id: string): Promise<Order> => ...
export const createOrder = (data: CreateOrderPayload): Promise<Order> => ...
export const updateOrder = (id: string, data: UpdateOrderPayload): Promise<Order> => ...
// ... similar for products and users
```

## State Management

Each domain uses a Zustand store slice:

```typescript
// store/ordersStore.ts
interface OrdersState {
  orders: Order[];
  loading: boolean;
  error: string | null;
  fetchOrders: (params: OrderQueryParams) => Promise<void>;
  createOrder: (data: CreateOrderPayload) => Promise<void>;
  updateOrder: (id: string, data: UpdateOrderPayload) => Promise<void>;
}

export const useOrdersStore = create<OrdersState>((set) => ({
  orders: [],
  loading: false,
  error: null,
  fetchOrders: async (params) => {
    set({ loading: true, error: null });
    try {
      const data = await getOrders(params);
      set({ orders: data.items, loading: false });
    } catch (e) {
      set({ error: (e as Error).message, loading: false });
    }
  },
  // ...
}));
```

## Data Models and Zod Schemas

```typescript
// types/index.ts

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
```

Zod schemas mirror these interfaces and are used with React Hook Form via `zodResolver`.

## Correctness Properties

### Property 1: Debounce timing invariant
For any sequence of keystrokes within a 300ms window, the `onSearch` callback SHALL be invoked exactly once, after the final keystroke's 300ms delay has elapsed.

### Property 2: Pagination bounds invariant
For any `currentPage` value, `currentPage` SHALL always satisfy `1 <= currentPage <= totalPages`. The `onPageChange` handler SHALL never be called with a value outside this range.

### Property 3: Form validation completeness
For any form submission, if the Zod schema validation fails for any field, the form SHALL NOT be submitted (no API call made), and every invalid field SHALL have a corresponding error message rendered.

### Property 4: Store loading state consistency
For any API call lifecycle, the store's `loading` flag SHALL be `true` during the call and `false` after completion (success or failure). It SHALL never remain `true` after a settled promise.

### Property 5: DataTable virtualization threshold
For any dataset, windowed rendering SHALL be activated if and only if `data.length > 100`. For datasets of 100 or fewer rows, all rows SHALL be rendered directly.

### Property 6: Mock API completeness
When `NEXT_PUBLIC_USE_MOCK_API=true`, every API service function SHALL return a non-null, schema-conformant response without making any network requests.
