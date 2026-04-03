# Implementation Plan: Admin Dashboard

## Overview

Incremental implementation of the admin dashboard in TypeScript/Next.js, starting with types and the API service layer, then shared UI components, then feature pages, and finally wiring everything together.

## Tasks

- [x] 1. Set up project foundation
  - Create the folder structure: `app/(admin)/`, `components/ui/`, `features/`, `services/`, `store/`, `hooks/`, `types/`, `utils/`
  - Create `.env.local.example` documenting `NEXT_PUBLIC_API_BASE_URL` and `NEXT_PUBLIC_USE_MOCK_API`
  - Install dependencies: `zustand`, `react-hook-form`, `zod`, `@hookform/resolvers`, `recharts`, `@tanstack/react-virtual`
  - _Requirements: 8.1, 8.4_

- [x] 2. Define TypeScript types and Zod schemas
  - [x] 2.1 Create `types/index.ts` with interfaces for `Order`, `Product`, `User`, `DashboardStats`, `LineItem`, `Address`, `PaginatedResponse`, and all query param types
    - _Requirements: 6.5_
  - [x] 2.2 Create Zod schemas for `Order`, `Product`, and `User` in `types/schemas.ts` to be used with `zodResolver`
    - _Requirements: 2.8, 2.11, 3.8, 3.11, 4.8, 4.11_

- [x] 3. Implement API service layer
  - [x] 3.1 Create `services/api.ts` with the `ApiError` class, base `request` helper, and all typed async functions: `getDashboardStats`, `getOrders`, `getOrderById`, `createOrder`, `updateOrder`, `getProducts`, `getProductById`, `createProduct`, `updateProduct`, `getUsers`, `getUserById`, `createUser`, `updateUser`
    - _Requirements: 6.1, 6.2, 6.3_
  - [x] 3.2 Create `services/mockData.ts` with realistic sample data for all endpoints, and wire the mock switch into `services/api.ts` so all functions return mock data when `NEXT_PUBLIC_USE_MOCK_API=true`
    - _Requirements: 6.4_
  - [x] 3.3 Write property test for mock API completeness (Property 6)
    - **Property 6: Mock API completeness**
    - **Validates: Requirements 6.4**

- [x] 4. Implement Zustand stores
  - [x] 4.1 Create `store/ordersStore.ts`, `store/productsStore.ts`, `store/usersStore.ts`, and `store/dashboardStore.ts`, each with `data`, `loading`, `error` state and async action functions that call the API service
    - _Requirements: 7.1, 7.2, 7.3, 7.4, 7.5_
  - [x] 4.2 Write property test for store loading state consistency (Property 4)
    - **Property 4: Store loading state consistency**
    - **Validates: Requirements 7.3, 7.4**

- [x] 5. Implement shared UI component library
  - [x] 5.1 Create `components/ui/Skeleton.tsx` — a generic skeleton block used by other components when `isLoading` is true
    - _Requirements: 5.6_
  - [x] 5.2 Create `components/ui/DataTable.tsx` accepting `columns`, `data`, `isLoading`, and `onRowAction` props; render skeleton rows when loading; activate `@tanstack/react-virtual` windowed rendering when `data.length > 100`
    - _Requirements: 5.1, 5.7, 8.5_
  - [ ]* 5.3 Write property test for DataTable virtualization threshold (Property 5)
    - **Property 5: DataTable virtualization threshold**
    - **Validates: Requirements 8.5**
  - [x] 5.4 Create `components/ui/Modal.tsx` accepting `isOpen`, `onClose`, `title`, and `children` props with focus trap behavior
    - _Requirements: 5.2_
  - [x] 5.5 Create `components/ui/TextInput.tsx`, `SelectInput.tsx`, and `DatePicker.tsx` with `name`, `label`, `error`, and `register` props compatible with React Hook Form
    - _Requirements: 5.3_
  - [x] 5.6 Create `components/ui/Pagination.tsx` accepting `currentPage`, `totalPages`, and `onPageChange` props; never call `onPageChange` with a value outside `[1, totalPages]`
    - _Requirements: 5.4_
  - [ ]* 5.7 Write property test for pagination bounds invariant (Property 2)
    - **Property 2: Pagination bounds invariant**
    - **Validates: Requirements 5.4_
  - [x] 5.8 Create `components/ui/SearchBar.tsx` accepting `onSearch` callback; implement 300ms debounce via `hooks/useDebounce.ts`
    - _Requirements: 5.5_
  - [ ]* 5.9 Write property test for debounce timing invariant (Property 1)
    - **Property 1: Debounce timing invariant**
    - **Validates: Requirements 5.5, 2.3, 3.3, 4.3_

- [x] 6. Checkpoint — Ensure all component and store tests pass
  - Ensure all tests pass, ask the user if questions arise.

- [x] 7. Implement Dashboard Overview page
  - [x] 7.1 Create `features/dashboard/DashboardStats.tsx` rendering four summary cards (total revenue, new users, total orders, average order value) with skeleton loading state
    - _Requirements: 1.1, 1.3_
  - [x] 7.2 Create `features/dashboard/RevenueChart.tsx` as a dynamically imported Recharts line chart (`next/dynamic` with `{ ssr: false }`) showing daily revenue over 30 days
    - _Requirements: 1.5, 8.3_
  - [x] 7.3 Create `features/dashboard/OrderStatusChart.tsx` as a dynamically imported Recharts bar chart showing order counts by status
    - _Requirements: 1.6, 8.3_
  - [x] 7.4 Create `app/(admin)/dashboard/page.tsx` as a Server Component that calls `getDashboardStats` and passes data to the feature components; display error message with retry button on failure
    - _Requirements: 1.2, 1.4, 1.7, 8.2_

- [x] 8. Implement Order Management page
  - [x] 8.1 Create `features/orders/OrdersTable.tsx` using `DataTable` with Order columns (ID, Customer Name, Status, Total Amount, Created Date) and row actions (View Details, Edit)
    - _Requirements: 2.1_
  - [x] 8.2 Create `features/orders/OrderDetails.tsx` rendered inside `Modal` showing line items, shipping address, and payment status
    - _Requirements: 2.6_
  - [x] 8.3 Create `features/orders/OrderForm.tsx` using React Hook Form + Zod for create and edit; display inline errors without closing modal on validation failure; call `createOrder` or `updateOrder` on valid submit
    - _Requirements: 2.7, 2.8, 2.9, 2.10, 2.11_
  - [ ]* 8.4 Write property test for form validation completeness (Property 3) using the Order schema
    - **Property 3: Form validation completeness**
    - **Validates: Requirements 2.8, 2.9, 2.11_
  - [x] 8.5 Create `app/(admin)/orders/page.tsx` wiring `useOrdersStore`, `SearchBar` (300ms debounce filter), status filter `SelectInput`, date range `DatePicker`, `OrdersTable`, `Pagination`, and order create/edit/view modals
    - _Requirements: 2.2, 2.3, 2.4, 2.5, 2.12_

- [x] 9. Implement Product Management page
  - [x] 9.1 Create `features/products/ProductsTable.tsx` using `DataTable` with Product columns (ID, Name, Category, Price, Stock, Status) and row actions (View Details, Edit)
    - _Requirements: 3.1_
  - [x] 9.2 Create `features/products/ProductDetails.tsx` rendered inside `Modal` showing images, description, and inventory breakdown
    - _Requirements: 3.6_
  - [x] 9.3 Create `features/products/ProductForm.tsx` using React Hook Form + Zod for create and edit; display inline errors without closing modal on validation failure; call `createProduct` or `updateProduct` on valid submit
    - _Requirements: 3.7, 3.8, 3.9, 3.10, 3.11_
  - [ ]* 9.4 Write property test for form validation completeness (Property 3) using the Product schema
    - **Property 3: Form validation completeness**
    - **Validates: Requirements 3.8, 3.9, 3.11_
  - [x] 9.5 Create `app/(admin)/products/page.tsx` wiring `useProductsStore`, `SearchBar`, category filter `SelectInput`, price range inputs, `ProductsTable`, `Pagination`, and product create/edit/view modals
    - _Requirements: 3.2, 3.3, 3.4, 3.5, 3.12_

- [x] 10. Implement User Management page
  - [x] 10.1 Create `features/users/UsersTable.tsx` using `DataTable` with User columns (ID, Name, Email, Role, Created Date) and row actions (View Details, Edit)
    - _Requirements: 4.1_
  - [x] 10.2 Create `features/users/UserDetails.tsx` rendered inside `Modal` showing contact details, role, and order history summary
    - _Requirements: 4.6_
  - [x] 10.3 Create `features/users/UserForm.tsx` using React Hook Form + Zod for create and edit; display inline errors without closing modal on validation failure; call `createUser` or `updateUser` on valid submit
    - _Requirements: 4.7, 4.8, 4.9, 4.10, 4.11_
  - [x] 10.4 Write property test for form validation completeness (Property 3) using the User schema
    - **Property 3: Form validation completeness**
    - **Validates: Requirements 4.8, 4.9, 4.11_
  - [x] 10.5 Create `app/(admin)/users/page.tsx` wiring `useUsersStore`, `SearchBar`, role filter `SelectInput`, date range `DatePicker`, `UsersTable`, `Pagination`, and user create/edit/view modals
    - _Requirements: 4.2, 4.3, 4.4, 4.5, 4.12_

- [x] 11. Final checkpoint — Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

## Notes

- Tasks marked with `*` are optional and can be skipped for a faster MVP
- Each task references specific requirements for traceability
- Chart components must use `next/dynamic` with `{ ssr: false }` to avoid SSR errors
- Mock API mode is toggled via `NEXT_PUBLIC_USE_MOCK_API=true` in `.env.local`
