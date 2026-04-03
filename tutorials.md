# Developer Tutorial — Admin Dashboard

Hướng dẫn này giúp dev mới hiểu cấu trúc dự án và biết cách thêm/sửa các tính năng mà không cần đọc toàn bộ codebase từ đầu.

---

## 1. Tổng quan dự án

Admin Dashboard cho một cửa hàng thời trang. Stack chính:

| Thư viện | Dùng để |
|---|---|
| Next.js 14 (App Router) | Framework, routing, SSR |
| TypeScript | Type safety |
| TailwindCSS | Styling |
| Zustand | Global state management |
| React Hook Form + Zod | Form validation |
| Recharts | Charts (dashboard) |
| @tanstack/react-virtual | Virtualized table khi data > 100 rows |

---

## 2. Cấu trúc thư mục

```
app/
  (admin)/
    layout.tsx          ← Layout chung cho tất cả admin pages (có Sidebar)
    dashboard/page.tsx
    orders/page.tsx
    products/page.tsx
    users/page.tsx
  layout.tsx            ← Root layout (font, html, body)
  page.tsx              ← Trang chủ "/"

components/ui/          ← Shared UI components dùng lại ở nhiều nơi
  DataTable.tsx
  Modal.tsx
  Sidebar.tsx
  SearchBar.tsx
  Pagination.tsx
  TextInput.tsx
  SelectInput.tsx
  DatePicker.tsx
  Skeleton.tsx

features/               ← Components gắn với từng domain
  dashboard/
  orders/
  products/
  users/

services/
  api.ts                ← Tất cả API calls đều đi qua đây
  mockData.ts           ← Dữ liệu giả để dev/test không cần backend

store/
  ordersStore.ts        ← Zustand store cho orders
  productsStore.ts
  usersStore.ts
  dashboardStore.ts

types/
  index.ts              ← TypeScript interfaces (Order, Product, User, ...)
  schemas.ts            ← Zod schemas dùng với React Hook Form

hooks/
  useDebounce.ts        ← Debounce hook dùng trong SearchBar
```

---

## 3. Chạy dự án

```bash
# Cài dependencies
npm install

# Tạo file env (copy từ example)
cp .env.local.example .env.local
```

Mở `.env.local` và đặt:
```
NEXT_PUBLIC_API_BASE_URL=http://localhost:3000
NEXT_PUBLIC_USE_MOCK_API=true
```

> Khi `NEXT_PUBLIC_USE_MOCK_API=true`, toàn bộ API calls sẽ trả về dữ liệu từ `services/mockData.ts` — không cần backend thật.

```bash
npm run dev
```

Mở trình duyệt vào `http://localhost:3000/dashboard`.

---

## 4. Luồng dữ liệu

Mỗi page admin đều đi theo luồng sau:

```
Page (app/(admin)/xxx/page.tsx)
  └── useXxxStore()           ← lấy data và actions từ Zustand store
        └── services/api.ts   ← gọi API (hoặc mock)
              └── mockData.ts ← trả về nếu USE_MOCK=true
```

Ví dụ cụ thể với Users:

```
app/(admin)/users/page.tsx
  → useUsersStore()  (store/usersStore.ts)
    → fetchUsers()
      → getUsers()   (services/api.ts)
        → getMockUsers() nếu mock mode
```

---

## 5. Cách thêm một page mới

Ví dụ: thêm trang **Promotions**.

### Bước 1 — Thêm type

Trong `types/index.ts`:

```typescript
export interface Promotion {
  id: string;
  code: string;
  discount: number;
  expiresAt: string;
  status: 'active' | 'expired';
}
```

### Bước 2 — Thêm Zod schema

Trong `types/schemas.ts`:

```typescript
export const CreatePromotionSchema = z.object({
  code: z.string().min(1, 'Code is required'),
  discount: z.number().min(1).max(100),
  expiresAt: z.string().min(1, 'Expiry date is required'),
  status: z.enum(['active', 'expired']),
});

export type CreatePromotionFormValues = z.infer<typeof CreatePromotionSchema>;
```

### Bước 3 — Thêm mock data

Trong `services/mockData.ts`, thêm array và các hàm mock:

```typescript
const PROMOTIONS: Promotion[] = [
  { id: 'promo-001', code: 'SUMMER20', discount: 20, expiresAt: '2026-08-31', status: 'active' },
  // ...
];

export function getMockPromotions(): Promotion[] {
  return [...PROMOTIONS];
}
```

### Bước 4 — Thêm API functions

Trong `services/api.ts`:

```typescript
import { getMockPromotions } from './mockData';

export async function getPromotions(): Promise<Promotion[]> {
  if (USE_MOCK) return getMockPromotions();
  return request<Promotion[]>('/api/promotions');
}
```

### Bước 5 — Tạo Zustand store

Tạo file `store/promotionsStore.ts`:

```typescript
import { create } from 'zustand';
import type { Promotion } from '@/types';
import { getPromotions } from '@/services/api';

interface PromotionsState {
  promotions: Promotion[];
  loading: boolean;
  error: string | null;
  fetchPromotions: () => Promise<void>;
}

export const usePromotionsStore = create<PromotionsState>((set) => ({
  promotions: [],
  loading: false,
  error: null,
  fetchPromotions: async () => {
    set({ loading: true, error: null });
    try {
      const data = await getPromotions();
      set({ promotions: data, loading: false });
    } catch (e) {
      set({ error: (e as Error).message, loading: false });
    }
  },
}));
```

### Bước 6 — Tạo feature components

Tạo `features/promotions/PromotionsTable.tsx`:

```typescript
'use client';

import { DataTable, type Column } from '@/components/ui/DataTable';
import type { Promotion } from '@/types';

const columns: Column<Promotion>[] = [
  { key: 'id', label: 'ID' },
  { key: 'code', label: 'Code' },
  { key: 'discount', label: 'Discount (%)', render: (v) => `${v}%` },
  { key: 'expiresAt', label: 'Expires At' },
  { key: 'status', label: 'Status' },
];

export function PromotionsTable({ promotions, isLoading, onAction }) {
  return (
    <DataTable
      columns={columns}
      data={promotions}
      isLoading={isLoading}
      onRowAction={onAction}
    />
  );
}
```

### Bước 7 — Tạo page

Tạo `app/(admin)/promotions/page.tsx`:

```typescript
'use client';

import { useEffect } from 'react';
import { usePromotionsStore } from '@/store/promotionsStore';
import { PromotionsTable } from '@/features/promotions/PromotionsTable';

export default function PromotionsPage() {
  const { promotions, loading, error, fetchPromotions } = usePromotionsStore();

  useEffect(() => { fetchPromotions(); }, [fetchPromotions]);

  return (
    <main className="p-6">
      <h1 className="text-2xl font-semibold mb-6">Promotions</h1>
      {error && <p className="text-red-600 mb-4">{error}</p>}
      <PromotionsTable promotions={promotions} isLoading={loading} onAction={() => {}} />
    </main>
  );
}
```

### Bước 8 — Thêm vào Sidebar

Trong `components/ui/Sidebar.tsx`, thêm vào `NAV_ITEMS`:

```typescript
{ href: '/promotions', label: 'Promotions', icon: '🎟️' },
```

---

## 6. Cách sửa một page hiện có

### Thêm cột vào bảng

Mở file `features/xxx/XxxTable.tsx`, thêm vào array `columns`:

```typescript
{ key: 'newField', label: 'New Column', render: (value) => <span>{String(value)}</span> },
```

### Thêm field vào form

1. Thêm field vào Zod schema trong `types/schemas.ts`
2. Thêm component input vào `features/xxx/XxxForm.tsx`

```typescript
<TextInput
  name="newField"
  label="New Field"
  register={register}
  error={errors.newField?.message}
/>
```

### Thêm filter mới

Trong `app/(admin)/xxx/page.tsx`:
1. Thêm state: `const [newFilter, setNewFilter] = useState('')`
2. Thêm vào `useEffect` dependencies và params khi gọi `fetchXxx()`
3. Thêm UI filter (select, input, ...) vào phần Filters

---

## 7. Shared UI components

### DataTable

```typescript
<DataTable
  columns={columns}       // định nghĩa cột
  data={items}            // mảng data
  isLoading={loading}     // hiện skeleton khi true
  onRowAction={(action, row) => handleAction(action, row)}
/>
```

Mỗi row tự động có nút "View Details" và "Edit". Action name tương ứng là `'view'` và `'edit'`.

### Modal

```typescript
<Modal isOpen={isOpen} onClose={() => setIsOpen(false)} title="Modal Title">
  {/* nội dung bên trong */}
</Modal>
```

### SearchBar

```typescript
<SearchBar onSearch={(query) => setSearch(query)} placeholder="Search..." />
```

Tự động debounce 300ms trước khi gọi `onSearch`.

### Pagination

```typescript
<Pagination
  currentPage={currentPage}
  totalPages={totalPages}
  onPageChange={(page) => setCurrentPage(page)}
/>
```

---

## 8. Chạy tests

```bash
# Chạy tất cả tests
node node_modules/vitest/vitest.mjs run

# Chạy test của một file cụ thể
node node_modules/vitest/vitest.mjs run features/users/__tests__/formValidation.property.test.ts
```

Test files nằm trong thư mục `__tests__/` bên trong từng module.

---

## 9. Các lưu ý quan trọng

- **Không dùng local state cho server data** — luôn dùng Zustand store
- **Chart components** phải dùng `next/dynamic` với `{ ssr: false }` để tránh lỗi SSR
- **Form validation** luôn dùng `zodResolver` với schema từ `types/schemas.ts`
- **Khi thêm API function mới**, nhớ thêm cả mock function tương ứng trong `mockData.ts`
- **Sidebar** được render trong `app/(admin)/layout.tsx` — chỉ cần sửa `NAV_ITEMS` trong `Sidebar.tsx` để thêm/bớt menu
