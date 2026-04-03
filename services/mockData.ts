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

// ---------------------------------------------------------------------------
// Seed data
// ---------------------------------------------------------------------------

const ORDERS: Order[] = [
  {
    id: 'ord-001',
    customerName: 'Alice Martin',
    status: 'delivered',
    totalAmount: 189.99,
    createdAt: '2026-03-01T10:00:00Z',
    lineItems: [
      { productId: 'prod-001', name: 'Silk Blouse', quantity: 1, unitPrice: 89.99, subtotal: 89.99 },
      { productId: 'prod-002', name: 'Linen Trousers', quantity: 1, unitPrice: 100.0, subtotal: 100.0 },
    ],
    shippingAddress: { street: '12 Oak Ave', city: 'New York', state: 'NY', zip: '10001', country: 'US' },
    paymentStatus: 'paid',
  },
  {
    id: 'ord-002',
    customerName: 'Bob Chen',
    status: 'processing',
    totalAmount: 74.5,
    createdAt: '2026-03-05T14:30:00Z',
    lineItems: [
      { productId: 'prod-003', name: 'Cotton Tee', quantity: 2, unitPrice: 29.99, subtotal: 59.98 },
      { productId: 'prod-004', name: 'Canvas Belt', quantity: 1, unitPrice: 14.52, subtotal: 14.52 },
    ],
    shippingAddress: { street: '88 Maple St', city: 'Chicago', state: 'IL', zip: '60601', country: 'US' },
    paymentStatus: 'paid',
  },
  {
    id: 'ord-003',
    customerName: 'Clara Diaz',
    status: 'pending',
    totalAmount: 320.0,
    createdAt: '2026-03-10T09:15:00Z',
    lineItems: [
      { productId: 'prod-005', name: 'Wool Coat', quantity: 1, unitPrice: 320.0, subtotal: 320.0 },
    ],
    shippingAddress: { street: '5 Elm Rd', city: 'Los Angeles', state: 'CA', zip: '90001', country: 'US' },
    paymentStatus: 'pending',
  },
  {
    id: 'ord-004',
    customerName: 'David Kim',
    status: 'shipped',
    totalAmount: 55.0,
    createdAt: '2026-03-12T16:45:00Z',
    lineItems: [
      { productId: 'prod-006', name: 'Denim Shorts', quantity: 1, unitPrice: 55.0, subtotal: 55.0 },
    ],
    shippingAddress: { street: '200 Pine Blvd', city: 'Houston', state: 'TX', zip: '77001', country: 'US' },
    paymentStatus: 'paid',
  },
  {
    id: 'ord-005',
    customerName: 'Eva Rossi',
    status: 'cancelled',
    totalAmount: 145.0,
    createdAt: '2026-03-15T11:00:00Z',
    lineItems: [
      { productId: 'prod-007', name: 'Leather Bag', quantity: 1, unitPrice: 145.0, subtotal: 145.0 },
    ],
    shippingAddress: { street: '9 Birch Lane', city: 'Miami', state: 'FL', zip: '33101', country: 'US' },
    paymentStatus: 'refunded',
  },
];

const PRODUCTS: Product[] = [
  {
    id: 'prod-001',
    name: 'Silk Blouse',
    sku: 'SB-001',
    category: 'Tops',
    price: 89.99,
    stock: 42,
    status: 'active',
    images: ['https://placehold.co/400x400?text=Silk+Blouse'],
    description: 'Elegant silk blouse with a relaxed fit.',
  },
  {
    id: 'prod-002',
    name: 'Linen Trousers',
    sku: 'LT-002',
    category: 'Bottoms',
    price: 100.0,
    stock: 30,
    status: 'active',
    images: ['https://placehold.co/400x400?text=Linen+Trousers'],
    description: 'Breathable linen trousers for warm weather.',
  },
  {
    id: 'prod-003',
    name: 'Cotton Tee',
    sku: 'CT-003',
    category: 'Tops',
    price: 29.99,
    stock: 120,
    status: 'active',
    images: ['https://placehold.co/400x400?text=Cotton+Tee'],
    description: 'Classic crew-neck cotton t-shirt.',
  },
  {
    id: 'prod-004',
    name: 'Canvas Belt',
    sku: 'CB-004',
    category: 'Accessories',
    price: 14.52,
    stock: 75,
    status: 'active',
    images: ['https://placehold.co/400x400?text=Canvas+Belt'],
    description: 'Durable canvas belt with metal buckle.',
  },
  {
    id: 'prod-005',
    name: 'Wool Coat',
    sku: 'WC-005',
    category: 'Outerwear',
    price: 320.0,
    stock: 15,
    status: 'active',
    images: ['https://placehold.co/400x400?text=Wool+Coat'],
    description: 'Premium wool coat for cold seasons.',
  },
  {
    id: 'prod-006',
    name: 'Denim Shorts',
    sku: 'DS-006',
    category: 'Bottoms',
    price: 55.0,
    stock: 60,
    status: 'active',
    images: ['https://placehold.co/400x400?text=Denim+Shorts'],
    description: 'Casual denim shorts with frayed hem.',
  },
  {
    id: 'prod-007',
    name: 'Leather Bag',
    sku: 'LB-007',
    category: 'Accessories',
    price: 145.0,
    stock: 0,
    status: 'inactive',
    images: ['https://placehold.co/400x400?text=Leather+Bag'],
    description: 'Genuine leather tote bag — currently out of stock.',
  },
];

const USERS: User[] = [
  { id: 'usr-001', name: 'Alice Martin', email: 'alice@example.com', role: 'customer', createdAt: '2025-01-10T08:00:00Z' },
  { id: 'usr-002', name: 'Bob Chen', email: 'bob@example.com', role: 'customer', createdAt: '2025-02-14T09:30:00Z' },
  { id: 'usr-003', name: 'Clara Diaz', email: 'clara@example.com', role: 'staff', createdAt: '2025-03-01T10:00:00Z' },
  { id: 'usr-004', name: 'David Kim', email: 'david@example.com', role: 'customer', createdAt: '2025-04-20T11:15:00Z' },
  { id: 'usr-005', name: 'Eva Rossi', email: 'eva@example.com', role: 'admin', createdAt: '2024-12-01T07:00:00Z' },
  { id: 'usr-006', name: 'Frank Nguyen', email: 'frank.nguyen@example.com', role: 'customer', createdAt: '2025-05-03T13:00:00Z' },
  { id: 'usr-007', name: 'Grace Lee', email: 'grace.lee@example.com', role: 'staff', createdAt: '2025-05-10T09:00:00Z' },
  { id: 'usr-008', name: 'Henry Park', email: 'henry.park@example.com', role: 'customer', createdAt: '2025-06-01T10:30:00Z' },
  { id: 'usr-009', name: 'Isabelle Dupont', email: 'isabelle.d@example.com', role: 'customer', createdAt: '2025-06-15T14:00:00Z' },
  { id: 'usr-010', name: 'James Wilson', email: 'james.w@example.com', role: 'customer', createdAt: '2025-07-04T08:45:00Z' },
  { id: 'usr-011', name: 'Karen Tanaka', email: 'karen.t@example.com', role: 'staff', createdAt: '2025-07-20T11:00:00Z' },
  { id: 'usr-012', name: 'Liam O\'Brien', email: 'liam.ob@example.com', role: 'customer', createdAt: '2025-08-01T16:00:00Z' },
  { id: 'usr-013', name: 'Mia Santos', email: 'mia.santos@example.com', role: 'customer', createdAt: '2025-08-18T10:15:00Z' },
  { id: 'usr-014', name: 'Noah Fischer', email: 'noah.f@example.com', role: 'admin', createdAt: '2025-09-05T07:30:00Z' },
  { id: 'usr-015', name: 'Olivia Brown', email: 'olivia.b@example.com', role: 'customer', createdAt: '2025-09-22T12:00:00Z' },
  { id: 'usr-016', name: 'Paul Moreau', email: 'paul.m@example.com', role: 'customer', createdAt: '2025-10-10T09:45:00Z' },
  { id: 'usr-017', name: 'Quinn Zhang', email: 'quinn.z@example.com', role: 'staff', createdAt: '2025-10-25T15:30:00Z' },
  { id: 'usr-018', name: 'Rachel Adams', email: 'rachel.a@example.com', role: 'customer', createdAt: '2025-11-03T08:00:00Z' },
  { id: 'usr-019', name: 'Samuel Torres', email: 'samuel.t@example.com', role: 'customer', createdAt: '2025-11-20T13:15:00Z' },
  { id: 'usr-020', name: 'Tina Yamamoto', email: 'tina.y@example.com', role: 'customer', createdAt: '2025-12-01T10:00:00Z' },
];

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

let orderIdCounter = ORDERS.length + 1;
let productIdCounter = PRODUCTS.length + 1;
let userIdCounter = USERS.length + 1;

// In-memory mutable copies so create/update mutations persist within a session
const ordersDb: Order[] = [...ORDERS];
const productsDb: Product[] = [...PRODUCTS];
const usersDb: User[] = [...USERS];

function paginate<T>(items: T[], page = 1, limit = 10): PaginatedResponse<T> {
  const totalPages = Math.max(1, Math.ceil(items.length / limit));
  const safePage = Math.min(Math.max(1, page), totalPages);
  const start = (safePage - 1) * limit;
  return {
    items: items.slice(start, start + limit),
    total: items.length,
    page: safePage,
    limit,
    totalPages,
  };
}

// ---------------------------------------------------------------------------
// Dashboard
// ---------------------------------------------------------------------------

export function getMockDashboardStats(): DashboardStats {
  const totalRevenue = ordersDb
    .filter((o) => o.status !== 'cancelled')
    .reduce((sum, o) => sum + o.totalAmount, 0);

  const dailyRevenue = Array.from({ length: 30 }, (_, i) => {
    const d = new Date('2026-03-05T00:00:00Z');
    d.setDate(d.getDate() + i);
    return {
      date: d.toISOString().slice(0, 10),
      revenue: Math.round(Math.random() * 800 + 200),
    };
  });

  const statusCounts: Record<string, number> = {};
  for (const o of ordersDb) {
    statusCounts[o.status] = (statusCounts[o.status] ?? 0) + 1;
  }

  return {
    totalRevenue,
    totalNewUsers: usersDb.length,
    totalOrders: ordersDb.length,
    averageOrderValue: totalRevenue / Math.max(1, ordersDb.filter((o) => o.status !== 'cancelled').length),
    dailyRevenue,
    ordersByStatus: Object.entries(statusCounts).map(([status, count]) => ({ status, count })),
  };
}

// ---------------------------------------------------------------------------
// Orders
// ---------------------------------------------------------------------------

export function getMockOrders(params: OrderQueryParams = {}): PaginatedResponse<Order> {
  let filtered = [...ordersDb];
  if (params.status) filtered = filtered.filter((o) => o.status === params.status);
  if (params.startDate) filtered = filtered.filter((o) => o.createdAt >= params.startDate!);
  if (params.endDate) filtered = filtered.filter((o) => o.createdAt <= params.endDate!);
  return paginate(filtered, params.page, params.limit);
}

export function getMockOrderById(id: string): Order {
  const order = ordersDb.find((o) => o.id === id);
  if (!order) throw new Error(`Order ${id} not found`);
  return order;
}

export function createMockOrder(data: CreateOrderPayload): Order {
  const order: Order = {
    ...data,
    id: `ord-${String(orderIdCounter++).padStart(3, '0')}`,
    createdAt: new Date().toISOString(),
  };
  ordersDb.push(order);
  return order;
}

export function updateMockOrder(id: string, data: UpdateOrderPayload): Order {
  const idx = ordersDb.findIndex((o) => o.id === id);
  if (idx === -1) throw new Error(`Order ${id} not found`);
  ordersDb[idx] = { ...ordersDb[idx], ...data };
  return ordersDb[idx];
}

// ---------------------------------------------------------------------------
// Products
// ---------------------------------------------------------------------------

export function getMockProducts(params: ProductQueryParams = {}): PaginatedResponse<Product> {
  let filtered = [...productsDb];
  if (params.category) filtered = filtered.filter((p) => p.category === params.category);
  if (params.minPrice !== undefined) filtered = filtered.filter((p) => p.price >= params.minPrice!);
  if (params.maxPrice !== undefined) filtered = filtered.filter((p) => p.price <= params.maxPrice!);
  return paginate(filtered, params.page, params.limit);
}

export function getMockProductById(id: string): Product {
  const product = productsDb.find((p) => p.id === id);
  if (!product) throw new Error(`Product ${id} not found`);
  return product;
}

export function createMockProduct(data: CreateProductPayload): Product {
  const product: Product = {
    ...data,
    id: `prod-${String(productIdCounter++).padStart(3, '0')}`,
  };
  productsDb.push(product);
  return product;
}

export function updateMockProduct(id: string, data: UpdateProductPayload): Product {
  const idx = productsDb.findIndex((p) => p.id === id);
  if (idx === -1) throw new Error(`Product ${id} not found`);
  productsDb[idx] = { ...productsDb[idx], ...data };
  return productsDb[idx];
}

// ---------------------------------------------------------------------------
// Users
// ---------------------------------------------------------------------------

export function getMockUsers(params: UserQueryParams = {}): PaginatedResponse<User> {
  let filtered = [...usersDb];
  if (params.role) filtered = filtered.filter((u) => u.role === params.role);
  if (params.startDate) filtered = filtered.filter((u) => u.createdAt >= params.startDate!);
  if (params.endDate) filtered = filtered.filter((u) => u.createdAt <= params.endDate!);
  return paginate(filtered, params.page, params.limit);
}

export function getMockUserById(id: string): User {
  const user = usersDb.find((u) => u.id === id);
  if (!user) throw new Error(`User ${id} not found`);
  return user;
}

export function createMockUser(data: CreateUserPayload): User {
  const user: User = {
    ...data,
    id: `usr-${String(userIdCounter++).padStart(3, '0')}`,
    createdAt: new Date().toISOString(),
  };
  usersDb.push(user);
  return user;
}

export function updateMockUser(id: string, data: UpdateUserPayload): User {
  const idx = usersDb.findIndex((u) => u.id === id);
  if (idx === -1) throw new Error(`User ${id} not found`);
  usersDb[idx] = { ...usersDb[idx], ...data };
  return usersDb[idx];
}
