/**
 * Property 4: Store loading state consistency
 * Validates: Requirements 7.3, 7.4
 *
 * For any API call lifecycle, the store's `loading` flag SHALL be `true`
 * during the call and `false` after completion (success or failure).
 * It SHALL never remain `true` after a settled promise.
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { test as fcTest, fc } from '@fast-check/vitest';

// ---------------------------------------------------------------------------
// Mock the API service module before importing stores
// ---------------------------------------------------------------------------
vi.mock('@/services/api', () => ({
  getOrders: vi.fn(),
  getOrderById: vi.fn(),
  createOrder: vi.fn(),
  updateOrder: vi.fn(),
  getProducts: vi.fn(),
  getProductById: vi.fn(),
  createProduct: vi.fn(),
  updateProduct: vi.fn(),
  getUsers: vi.fn(),
  getUserById: vi.fn(),
  createUser: vi.fn(),
  updateUser: vi.fn(),
  getDashboardStats: vi.fn(),
}));

import * as api from '@/services/api';
import { useOrdersStore } from '../ordersStore';
import { useProductsStore } from '../productsStore';
import { useUsersStore } from '../usersStore';
import { useDashboardStore } from '../dashboardStore';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/** Reset a Zustand store to its initial state between tests. */
function resetStore(store: { setState: (s: object) => void }) {
  store.setState({
    loading: false,
    error: null,
  });
}

/** Capture loading snapshots during an async action. */
async function captureLoadingSnapshots<S extends { loading: boolean }>(
  store: { getState: () => S; subscribe: (cb: () => void) => () => void },
  action: () => Promise<unknown>,
): Promise<{ duringCall: boolean; afterCall: boolean }> {
  let loadingDuringCall = false;

  // Subscribe to state changes to detect loading=true while the promise is in flight
  const unsub = store.subscribe(() => {
    if (store.getState().loading) {
      loadingDuringCall = true;
    }
  });

  await action().catch(() => {
    // swallow — we only care about loading state, not the result
  });

  unsub();

  return {
    duringCall: loadingDuringCall,
    afterCall: store.getState().loading,
  };
}

// ---------------------------------------------------------------------------
// Shared sample payloads
// ---------------------------------------------------------------------------

const sampleOrder = {
  id: 'ord-001',
  customerName: 'Alice',
  status: 'pending' as const,
  totalAmount: 50,
  createdAt: '2026-01-01T00:00:00Z',
  lineItems: [],
  shippingAddress: { street: '1 St', city: 'NYC', state: 'NY', zip: '10001', country: 'US' },
  paymentStatus: 'pending',
};

const samplePaginated = <T>(items: T[]) => ({
  items,
  total: items.length,
  page: 1,
  limit: 10,
  totalPages: 1,
});

const sampleProduct = {
  id: 'prod-001',
  name: 'Tee',
  sku: 'T-001',
  category: 'Tops',
  price: 29.99,
  stock: 10,
  status: 'active' as const,
  images: [],
  description: '',
};

const sampleUser = {
  id: 'usr-001',
  name: 'Alice',
  email: 'alice@example.com',
  role: 'customer' as const,
  createdAt: '2026-01-01T00:00:00Z',
};

const sampleStats = {
  totalRevenue: 1000,
  totalNewUsers: 5,
  totalOrders: 10,
  averageOrderValue: 100,
  dailyRevenue: [],
  ordersByStatus: [],
};

// ---------------------------------------------------------------------------
// Orders store
// ---------------------------------------------------------------------------

describe('Property 4: Store loading state consistency — Orders', () => {
  beforeEach(() => resetStore(useOrdersStore));
  afterEach(() => vi.clearAllMocks());

  it('loading is true during fetchOrders and false after success', async () => {
    vi.mocked(api.getOrders).mockResolvedValue(samplePaginated([sampleOrder]));
    const { duringCall, afterCall } = await captureLoadingSnapshots(
      useOrdersStore,
      () => useOrdersStore.getState().fetchOrders(),
    );
    expect(duringCall).toBe(true);
    expect(afterCall).toBe(false);
  });

  it('loading is false after fetchOrders failure', async () => {
    vi.mocked(api.getOrders).mockRejectedValue(new Error('network error'));
    await useOrdersStore.getState().fetchOrders().catch(() => {});
    expect(useOrdersStore.getState().loading).toBe(false);
    expect(useOrdersStore.getState().error).toBe('network error');
  });

  it('loading is true during fetchOrderById and false after success', async () => {
    vi.mocked(api.getOrderById).mockResolvedValue(sampleOrder);
    const { duringCall, afterCall } = await captureLoadingSnapshots(
      useOrdersStore,
      () => useOrdersStore.getState().fetchOrderById('ord-001'),
    );
    expect(duringCall).toBe(true);
    expect(afterCall).toBe(false);
  });

  it('loading is false after fetchOrderById failure', async () => {
    vi.mocked(api.getOrderById).mockRejectedValue(new Error('not found'));
    await useOrdersStore.getState().fetchOrderById('ord-999').catch(() => {});
    expect(useOrdersStore.getState().loading).toBe(false);
  });

  it('loading is true during createOrder and false after success', async () => {
    vi.mocked(api.createOrder).mockResolvedValue(sampleOrder);
    const { duringCall, afterCall } = await captureLoadingSnapshots(
      useOrdersStore,
      () => useOrdersStore.getState().createOrder({} as never),
    );
    expect(duringCall).toBe(true);
    expect(afterCall).toBe(false);
  });

  it('loading is false after createOrder failure', async () => {
    vi.mocked(api.createOrder).mockRejectedValue(new Error('bad request'));
    await useOrdersStore.getState().createOrder({} as never).catch(() => {});
    expect(useOrdersStore.getState().loading).toBe(false);
  });

  it('loading is true during updateOrder and false after success', async () => {
    vi.mocked(api.updateOrder).mockResolvedValue(sampleOrder);
    const { duringCall, afterCall } = await captureLoadingSnapshots(
      useOrdersStore,
      () => useOrdersStore.getState().updateOrder('ord-001', {}),
    );
    expect(duringCall).toBe(true);
    expect(afterCall).toBe(false);
  });

  it('loading is false after updateOrder failure', async () => {
    vi.mocked(api.updateOrder).mockRejectedValue(new Error('server error'));
    await useOrdersStore.getState().updateOrder('ord-001', {}).catch(() => {});
    expect(useOrdersStore.getState().loading).toBe(false);
  });

  // Property-based: loading always false after any settled promise, regardless of delay
  fcTest.prop([fc.boolean()])('loading never remains true after fetchOrders settles (Property 4)', async (shouldFail) => {
    if (shouldFail) {
      vi.mocked(api.getOrders).mockRejectedValue(new Error('fail'));
    } else {
      vi.mocked(api.getOrders).mockResolvedValue(samplePaginated([sampleOrder]));
    }
    resetStore(useOrdersStore);
    await useOrdersStore.getState().fetchOrders().catch(() => {});
    expect(useOrdersStore.getState().loading).toBe(false);
  });
});

// ---------------------------------------------------------------------------
// Products store
// ---------------------------------------------------------------------------

describe('Property 4: Store loading state consistency — Products', () => {
  beforeEach(() => resetStore(useProductsStore));
  afterEach(() => vi.clearAllMocks());

  it('loading is true during fetchProducts and false after success', async () => {
    vi.mocked(api.getProducts).mockResolvedValue(samplePaginated([sampleProduct]));
    const { duringCall, afterCall } = await captureLoadingSnapshots(
      useProductsStore,
      () => useProductsStore.getState().fetchProducts(),
    );
    expect(duringCall).toBe(true);
    expect(afterCall).toBe(false);
  });

  it('loading is false after fetchProducts failure', async () => {
    vi.mocked(api.getProducts).mockRejectedValue(new Error('network error'));
    await useProductsStore.getState().fetchProducts().catch(() => {});
    expect(useProductsStore.getState().loading).toBe(false);
    expect(useProductsStore.getState().error).toBe('network error');
  });

  it('loading is true during createProduct and false after success', async () => {
    vi.mocked(api.createProduct).mockResolvedValue(sampleProduct);
    const { duringCall, afterCall } = await captureLoadingSnapshots(
      useProductsStore,
      () => useProductsStore.getState().createProduct({} as never),
    );
    expect(duringCall).toBe(true);
    expect(afterCall).toBe(false);
  });

  it('loading is false after createProduct failure', async () => {
    vi.mocked(api.createProduct).mockRejectedValue(new Error('bad request'));
    await useProductsStore.getState().createProduct({} as never).catch(() => {});
    expect(useProductsStore.getState().loading).toBe(false);
  });

  it('loading is true during updateProduct and false after success', async () => {
    vi.mocked(api.updateProduct).mockResolvedValue(sampleProduct);
    const { duringCall, afterCall } = await captureLoadingSnapshots(
      useProductsStore,
      () => useProductsStore.getState().updateProduct('prod-001', {}),
    );
    expect(duringCall).toBe(true);
    expect(afterCall).toBe(false);
  });

  it('loading is false after updateProduct failure', async () => {
    vi.mocked(api.updateProduct).mockRejectedValue(new Error('server error'));
    await useProductsStore.getState().updateProduct('prod-001', {}).catch(() => {});
    expect(useProductsStore.getState().loading).toBe(false);
  });

  fcTest.prop([fc.boolean()])('loading never remains true after fetchProducts settles (Property 4)', async (shouldFail) => {
    if (shouldFail) {
      vi.mocked(api.getProducts).mockRejectedValue(new Error('fail'));
    } else {
      vi.mocked(api.getProducts).mockResolvedValue(samplePaginated([sampleProduct]));
    }
    resetStore(useProductsStore);
    await useProductsStore.getState().fetchProducts().catch(() => {});
    expect(useProductsStore.getState().loading).toBe(false);
  });
});

// ---------------------------------------------------------------------------
// Users store
// ---------------------------------------------------------------------------

describe('Property 4: Store loading state consistency — Users', () => {
  beforeEach(() => resetStore(useUsersStore));
  afterEach(() => vi.clearAllMocks());

  it('loading is true during fetchUsers and false after success', async () => {
    vi.mocked(api.getUsers).mockResolvedValue(samplePaginated([sampleUser]));
    const { duringCall, afterCall } = await captureLoadingSnapshots(
      useUsersStore,
      () => useUsersStore.getState().fetchUsers(),
    );
    expect(duringCall).toBe(true);
    expect(afterCall).toBe(false);
  });

  it('loading is false after fetchUsers failure', async () => {
    vi.mocked(api.getUsers).mockRejectedValue(new Error('network error'));
    await useUsersStore.getState().fetchUsers().catch(() => {});
    expect(useUsersStore.getState().loading).toBe(false);
    expect(useUsersStore.getState().error).toBe('network error');
  });

  it('loading is true during createUser and false after success', async () => {
    vi.mocked(api.createUser).mockResolvedValue(sampleUser);
    const { duringCall, afterCall } = await captureLoadingSnapshots(
      useUsersStore,
      () => useUsersStore.getState().createUser({} as never),
    );
    expect(duringCall).toBe(true);
    expect(afterCall).toBe(false);
  });

  it('loading is false after createUser failure', async () => {
    vi.mocked(api.createUser).mockRejectedValue(new Error('bad request'));
    await useUsersStore.getState().createUser({} as never).catch(() => {});
    expect(useUsersStore.getState().loading).toBe(false);
  });

  it('loading is true during updateUser and false after success', async () => {
    vi.mocked(api.updateUser).mockResolvedValue(sampleUser);
    const { duringCall, afterCall } = await captureLoadingSnapshots(
      useUsersStore,
      () => useUsersStore.getState().updateUser('usr-001', {}),
    );
    expect(duringCall).toBe(true);
    expect(afterCall).toBe(false);
  });

  it('loading is false after updateUser failure', async () => {
    vi.mocked(api.updateUser).mockRejectedValue(new Error('server error'));
    await useUsersStore.getState().updateUser('usr-001', {}).catch(() => {});
    expect(useUsersStore.getState().loading).toBe(false);
  });

  fcTest.prop([fc.boolean()])('loading never remains true after fetchUsers settles (Property 4)', async (shouldFail) => {
    if (shouldFail) {
      vi.mocked(api.getUsers).mockRejectedValue(new Error('fail'));
    } else {
      vi.mocked(api.getUsers).mockResolvedValue(samplePaginated([sampleUser]));
    }
    resetStore(useUsersStore);
    await useUsersStore.getState().fetchUsers().catch(() => {});
    expect(useUsersStore.getState().loading).toBe(false);
  });
});

// ---------------------------------------------------------------------------
// Dashboard store
// ---------------------------------------------------------------------------

describe('Property 4: Store loading state consistency — Dashboard', () => {
  beforeEach(() => resetStore(useDashboardStore));
  afterEach(() => vi.clearAllMocks());

  it('loading is true during fetchStats and false after success', async () => {
    vi.mocked(api.getDashboardStats).mockResolvedValue(sampleStats);
    const { duringCall, afterCall } = await captureLoadingSnapshots(
      useDashboardStore,
      () => useDashboardStore.getState().fetchStats(),
    );
    expect(duringCall).toBe(true);
    expect(afterCall).toBe(false);
  });

  it('loading is false after fetchStats failure', async () => {
    vi.mocked(api.getDashboardStats).mockRejectedValue(new Error('network error'));
    await useDashboardStore.getState().fetchStats().catch(() => {});
    expect(useDashboardStore.getState().loading).toBe(false);
    expect(useDashboardStore.getState().error).toBe('network error');
  });

  fcTest.prop([fc.boolean()])('loading never remains true after fetchStats settles (Property 4)', async (shouldFail) => {
    if (shouldFail) {
      vi.mocked(api.getDashboardStats).mockRejectedValue(new Error('fail'));
    } else {
      vi.mocked(api.getDashboardStats).mockResolvedValue(sampleStats);
    }
    resetStore(useDashboardStore);
    await useDashboardStore.getState().fetchStats().catch(() => {});
    expect(useDashboardStore.getState().loading).toBe(false);
  });
});
