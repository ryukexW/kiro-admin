import { create } from 'zustand';
import type {
  Order,
  PaginatedResponse,
  OrderQueryParams,
  CreateOrderPayload,
  UpdateOrderPayload,
} from '@/types';
import { getOrders, getOrderById, createOrder, updateOrder } from '@/services/api';

interface OrdersState {
  orders: Order[];
  total: number;
  page: number;
  totalPages: number;
  loading: boolean;
  error: string | null;
  fetchOrders: (params?: OrderQueryParams) => Promise<void>;
  fetchOrderById: (id: string) => Promise<Order>;
  createOrder: (data: CreateOrderPayload) => Promise<Order>;
  updateOrder: (id: string, data: UpdateOrderPayload) => Promise<Order>;
}

export const useOrdersStore = create<OrdersState>((set) => ({
  orders: [],
  total: 0,
  page: 1,
  totalPages: 1,
  loading: false,
  error: null,

  fetchOrders: async (params = {}) => {
    set({ loading: true, error: null });
    try {
      const data: PaginatedResponse<Order> = await getOrders(params);
      set({ orders: data.items, total: data.total, page: data.page, totalPages: data.totalPages, loading: false });
    } catch (e) {
      set({ error: (e as Error).message, loading: false });
    }
  },

  fetchOrderById: async (id) => {
    set({ loading: true, error: null });
    try {
      const order = await getOrderById(id);
      set({ loading: false });
      return order;
    } catch (e) {
      set({ error: (e as Error).message, loading: false });
      throw e;
    }
  },

  createOrder: async (data) => {
    set({ loading: true, error: null });
    try {
      const order = await createOrder(data);
      set((state) => ({ orders: [order, ...state.orders], loading: false }));
      return order;
    } catch (e) {
      set({ error: (e as Error).message, loading: false });
      throw e;
    }
  },

  updateOrder: async (id, data) => {
    set({ loading: true, error: null });
    try {
      const updated = await updateOrder(id, data);
      set((state) => ({
        orders: state.orders.map((o) => (o.id === id ? updated : o)),
        loading: false,
      }));
      return updated;
    } catch (e) {
      set({ error: (e as Error).message, loading: false });
      throw e;
    }
  },
}));
