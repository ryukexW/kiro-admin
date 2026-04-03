/**
 * Property 6: Mock API completeness
 * Validates: Requirements 6.4
 *
 * When NEXT_PUBLIC_USE_MOCK_API=true, every API service function SHALL return
 * a non-null, schema-conformant response without making any network requests.
 */

import { describe, it, expect, vi, beforeAll, afterAll } from 'vitest';
import { test as fcTest, fc } from '@fast-check/vitest';
import { z } from 'zod';
import {
  OrderSchema,
  ProductSchema,
  UserSchema,
} from '../../types/schemas';

// ---------------------------------------------------------------------------
// Schema for DashboardStats (not in schemas.ts, defined inline)
// ---------------------------------------------------------------------------
const DashboardStatsSchema = z.object({
  totalRevenue: z.number(),
  totalNewUsers: z.number(),
  totalOrders: z.number(),
  averageOrderValue: z.number(),
  dailyRevenue: z.array(z.object({ date: z.string(), revenue: z.number() })),
  ordersByStatus: z.array(z.object({ status: z.string(), count: z.number() })),
});

const PaginatedSchema = <T extends z.ZodTypeAny>(itemSchema: T) =>
  z.object({
    items: z.array(itemSchema),
    total: z.number(),
    page: z.number(),
    limit: z.number(),
    totalPages: z.number(),
  });

// ---------------------------------------------------------------------------
// Setup: enable mock mode and spy on fetch BEFORE importing api.ts
// ---------------------------------------------------------------------------
beforeAll(() => {
  process.env.NEXT_PUBLIC_USE_MOCK_API = 'true';
  // Spy on global fetch — it must never be called in mock mode
  vi.stubGlobal('fetch', vi.fn(() => Promise.reject(new Error('fetch must not be called in mock mode'))));
});

afterAll(() => {
  vi.unstubAllGlobals();
  delete process.env.NEXT_PUBLIC_USE_MOCK_API;
});

// ---------------------------------------------------------------------------
// Lazy import so env var is set before the module evaluates USE_MOCK
// ---------------------------------------------------------------------------
async function getApi() {
  return import('../api');
}

// ---------------------------------------------------------------------------
// Helper: valid create payloads
// ---------------------------------------------------------------------------
const sampleOrderPayload = {
  customerName: 'Test User',
  status: 'pending' as const,
  totalAmount: 50,
  lineItems: [{ productId: 'p1', name: 'Item', quantity: 1, unitPrice: 50, subtotal: 50 }],
  shippingAddress: { street: '1 Main St', city: 'NYC', state: 'NY', zip: '10001', country: 'US' },
  paymentStatus: 'pending',
};

const sampleProductPayload = {
  name: 'Test Product',
  sku: 'TP-001',
  category: 'Tops',
  price: 29.99,
  stock: 10,
  status: 'active' as const,
  images: [],
  description: 'A test product',
};

const sampleUserPayload = {
  name: 'Test User',
  email: 'test@example.com',
  role: 'customer' as const,
};

// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------

describe('Property 6: Mock API completeness', () => {
  it('getDashboardStats returns non-null schema-conformant response', async () => {
    const { getDashboardStats } = await getApi();
    const result = await getDashboardStats();
    expect(result).not.toBeNull();
    const parsed = DashboardStatsSchema.safeParse(result);
    expect(parsed.success, `Schema errors: ${JSON.stringify(parsed.error)}`).toBe(true);
    expect(fetch).not.toHaveBeenCalled();
  });

  it('getOrders returns non-null schema-conformant paginated response', async () => {
    const { getOrders } = await getApi();
    const result = await getOrders();
    expect(result).not.toBeNull();
    const parsed = PaginatedSchema(OrderSchema).safeParse(result);
    expect(parsed.success, `Schema errors: ${JSON.stringify(parsed.error)}`).toBe(true);
    expect(fetch).not.toHaveBeenCalled();
  });

  it('getOrderById returns non-null schema-conformant order', async () => {
    const { getOrderById } = await getApi();
    const result = await getOrderById('ord-001');
    expect(result).not.toBeNull();
    const parsed = OrderSchema.safeParse(result);
    expect(parsed.success, `Schema errors: ${JSON.stringify(parsed.error)}`).toBe(true);
    expect(fetch).not.toHaveBeenCalled();
  });

  it('createOrder returns non-null schema-conformant order', async () => {
    const { createOrder } = await getApi();
    const result = await createOrder(sampleOrderPayload);
    expect(result).not.toBeNull();
    const parsed = OrderSchema.safeParse(result);
    expect(parsed.success, `Schema errors: ${JSON.stringify(parsed.error)}`).toBe(true);
    expect(fetch).not.toHaveBeenCalled();
  });

  it('updateOrder returns non-null schema-conformant order', async () => {
    const { updateOrder } = await getApi();
    const result = await updateOrder('ord-001', { status: 'processing' });
    expect(result).not.toBeNull();
    const parsed = OrderSchema.safeParse(result);
    expect(parsed.success, `Schema errors: ${JSON.stringify(parsed.error)}`).toBe(true);
    expect(fetch).not.toHaveBeenCalled();
  });

  it('getProducts returns non-null schema-conformant paginated response', async () => {
    const { getProducts } = await getApi();
    const result = await getProducts();
    expect(result).not.toBeNull();
    const parsed = PaginatedSchema(ProductSchema).safeParse(result);
    expect(parsed.success, `Schema errors: ${JSON.stringify(parsed.error)}`).toBe(true);
    expect(fetch).not.toHaveBeenCalled();
  });

  it('getProductById returns non-null schema-conformant product', async () => {
    const { getProductById } = await getApi();
    const result = await getProductById('prod-001');
    expect(result).not.toBeNull();
    const parsed = ProductSchema.safeParse(result);
    expect(parsed.success, `Schema errors: ${JSON.stringify(parsed.error)}`).toBe(true);
    expect(fetch).not.toHaveBeenCalled();
  });

  it('createProduct returns non-null schema-conformant product', async () => {
    const { createProduct } = await getApi();
    const result = await createProduct(sampleProductPayload);
    expect(result).not.toBeNull();
    const parsed = ProductSchema.safeParse(result);
    expect(parsed.success, `Schema errors: ${JSON.stringify(parsed.error)}`).toBe(true);
    expect(fetch).not.toHaveBeenCalled();
  });

  it('updateProduct returns non-null schema-conformant product', async () => {
    const { updateProduct } = await getApi();
    const result = await updateProduct('prod-001', { price: 99.99 });
    expect(result).not.toBeNull();
    const parsed = ProductSchema.safeParse(result);
    expect(parsed.success, `Schema errors: ${JSON.stringify(parsed.error)}`).toBe(true);
    expect(fetch).not.toHaveBeenCalled();
  });

  it('getUsers returns non-null schema-conformant paginated response', async () => {
    const { getUsers } = await getApi();
    const result = await getUsers();
    expect(result).not.toBeNull();
    const parsed = PaginatedSchema(UserSchema).safeParse(result);
    expect(parsed.success, `Schema errors: ${JSON.stringify(parsed.error)}`).toBe(true);
    expect(fetch).not.toHaveBeenCalled();
  });

  it('getUserById returns non-null schema-conformant user', async () => {
    const { getUserById } = await getApi();
    const result = await getUserById('usr-001');
    expect(result).not.toBeNull();
    const parsed = UserSchema.safeParse(result);
    expect(parsed.success, `Schema errors: ${JSON.stringify(parsed.error)}`).toBe(true);
    expect(fetch).not.toHaveBeenCalled();
  });

  it('createUser returns non-null schema-conformant user', async () => {
    const { createUser } = await getApi();
    const result = await createUser(sampleUserPayload);
    expect(result).not.toBeNull();
    const parsed = UserSchema.safeParse(result);
    expect(parsed.success, `Schema errors: ${JSON.stringify(parsed.error)}`).toBe(true);
    expect(fetch).not.toHaveBeenCalled();
  });

  it('updateUser returns non-null schema-conformant user', async () => {
    const { updateUser } = await getApi();
    const result = await updateUser('usr-001', { name: 'Updated Name' });
    expect(result).not.toBeNull();
    const parsed = UserSchema.safeParse(result);
    expect(parsed.success, `Schema errors: ${JSON.stringify(parsed.error)}`).toBe(true);
    expect(fetch).not.toHaveBeenCalled();
  });

  // ---------------------------------------------------------------------------
  // Property-based test: all query param combinations still return valid shapes
  // ---------------------------------------------------------------------------
  fcTest.prop([
    fc.record({
      page: fc.integer({ min: 1, max: 5 }),
      limit: fc.integer({ min: 1, max: 20 }),
    }),
  ])('getOrders with arbitrary params always returns schema-conformant response (Property 6)', async (params) => {
    const { getOrders } = await getApi();
    const result = await getOrders(params);
    expect(result).not.toBeNull();
    const parsed = PaginatedSchema(OrderSchema).safeParse(result);
    expect(parsed.success).toBe(true);
    expect(fetch).not.toHaveBeenCalled();
  });

  fcTest.prop([
    fc.record({
      page: fc.integer({ min: 1, max: 5 }),
      limit: fc.integer({ min: 1, max: 20 }),
    }),
  ])('getProducts with arbitrary params always returns schema-conformant response (Property 6)', async (params) => {
    const { getProducts } = await getApi();
    const result = await getProducts(params);
    expect(result).not.toBeNull();
    const parsed = PaginatedSchema(ProductSchema).safeParse(result);
    expect(parsed.success).toBe(true);
    expect(fetch).not.toHaveBeenCalled();
  });

  fcTest.prop([
    fc.record({
      page: fc.integer({ min: 1, max: 5 }),
      limit: fc.integer({ min: 1, max: 20 }),
    }),
  ])('getUsers with arbitrary params always returns schema-conformant response (Property 6)', async (params) => {
    const { getUsers } = await getApi();
    const result = await getUsers(params);
    expect(result).not.toBeNull();
    const parsed = PaginatedSchema(UserSchema).safeParse(result);
    expect(parsed.success).toBe(true);
    expect(fetch).not.toHaveBeenCalled();
  });
});
