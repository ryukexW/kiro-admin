import { create } from 'zustand';
import type {
  Product,
  PaginatedResponse,
  ProductQueryParams,
  CreateProductPayload,
  UpdateProductPayload,
} from '@/types';
import { getProducts, getProductById, createProduct, updateProduct } from '@/services/api';

interface ProductsState {
  products: Product[];
  total: number;
  page: number;
  totalPages: number;
  loading: boolean;
  error: string | null;
  fetchProducts: (params?: ProductQueryParams) => Promise<void>;
  fetchProductById: (id: string) => Promise<Product>;
  createProduct: (data: CreateProductPayload) => Promise<Product>;
  updateProduct: (id: string, data: UpdateProductPayload) => Promise<Product>;
}

export const useProductsStore = create<ProductsState>((set) => ({
  products: [],
  total: 0,
  page: 1,
  totalPages: 1,
  loading: false,
  error: null,

  fetchProducts: async (params = {}) => {
    set({ loading: true, error: null });
    try {
      const data: PaginatedResponse<Product> = await getProducts(params);
      set({ products: data.items, total: data.total, page: data.page, totalPages: data.totalPages, loading: false });
    } catch (e) {
      set({ error: (e as Error).message, loading: false });
    }
  },

  fetchProductById: async (id) => {
    set({ loading: true, error: null });
    try {
      const product = await getProductById(id);
      set({ loading: false });
      return product;
    } catch (e) {
      set({ error: (e as Error).message, loading: false });
      throw e;
    }
  },

  createProduct: async (data) => {
    set({ loading: true, error: null });
    try {
      const product = await createProduct(data);
      set((state) => ({ products: [product, ...state.products], loading: false }));
      return product;
    } catch (e) {
      set({ error: (e as Error).message, loading: false });
      throw e;
    }
  },

  updateProduct: async (id, data) => {
    set({ loading: true, error: null });
    try {
      const updated = await updateProduct(id, data);
      set((state) => ({
        products: state.products.map((p) => (p.id === id ? updated : p)),
        loading: false,
      }));
      return updated;
    } catch (e) {
      set({ error: (e as Error).message, loading: false });
      throw e;
    }
  },
}));
