import { create } from 'zustand';
import type {
  User,
  PaginatedResponse,
  UserQueryParams,
  CreateUserPayload,
  UpdateUserPayload,
} from '@/types';
import { getUsers, getUserById, createUser, updateUser } from '@/services/api';

interface UsersState {
  users: User[];
  total: number;
  page: number;
  totalPages: number;
  loading: boolean;
  error: string | null;
  fetchUsers: (params?: UserQueryParams) => Promise<void>;
  fetchUserById: (id: string) => Promise<User>;
  createUser: (data: CreateUserPayload) => Promise<User>;
  updateUser: (id: string, data: UpdateUserPayload) => Promise<User>;
}

export const useUsersStore = create<UsersState>((set) => ({
  users: [],
  total: 0,
  page: 1,
  totalPages: 1,
  loading: false,
  error: null,

  fetchUsers: async (params = {}) => {
    set({ loading: true, error: null });
    try {
      const data: PaginatedResponse<User> = await getUsers(params);
      set({ users: data.items, total: data.total, page: data.page, totalPages: data.totalPages, loading: false });
    } catch (e) {
      set({ error: (e as Error).message, loading: false });
    }
  },

  fetchUserById: async (id) => {
    set({ loading: true, error: null });
    try {
      const user = await getUserById(id);
      set({ loading: false });
      return user;
    } catch (e) {
      set({ error: (e as Error).message, loading: false });
      throw e;
    }
  },

  createUser: async (data) => {
    set({ loading: true, error: null });
    try {
      const user = await createUser(data);
      set((state) => ({ users: [user, ...state.users], loading: false }));
      return user;
    } catch (e) {
      set({ error: (e as Error).message, loading: false });
      throw e;
    }
  },

  updateUser: async (id, data) => {
    set({ loading: true, error: null });
    try {
      const updated = await updateUser(id, data);
      set((state) => ({
        users: state.users.map((u) => (u.id === id ? updated : u)),
        loading: false,
      }));
      return updated;
    } catch (e) {
      set({ error: (e as Error).message, loading: false });
      throw e;
    }
  },
}));
