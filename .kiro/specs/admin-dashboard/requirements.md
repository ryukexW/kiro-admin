# Requirements Document

## Introduction

A full-featured Admin Dashboard for a fashion e-commerce store built with Next.js (App Router), TypeScript, TailwindCSS, and React Hook Form + Zod. The dashboard provides store administrators with real-time visibility into revenue, orders, products, and users through a clean, responsive, modular interface backed by REST APIs.

## Glossary

- **Dashboard**: The main overview page displaying aggregated store metrics and charts
- **Admin**: An authenticated store administrator who manages the system
- **Order**: A customer purchase record containing items, status, and payment details
- **Product**: A fashion item listed in the store with attributes like category, price, and stock
- **User**: A registered customer or staff account in the system
- **DataTable**: A reusable table component supporting sorting, pagination, and row actions
- **Modal**: A reusable overlay dialog used for create/edit forms
- **API_Service**: The service layer responsible for communicating with external REST APIs
- **Store**: The Zustand or Redux Toolkit global state container
- **Validator**: The Zod schema validation layer used with React Hook Form

## Requirements

### Requirement 1: Dashboard Overview Page

**User Story:** As an Admin, I want to see a summary of store performance on a single page, so that I can quickly assess revenue, orders, and user growth.

#### Acceptance Criteria

1. THE Dashboard SHALL display a summary card for total revenue, total new users, total orders, and average order value.
2. WHEN the Dashboard page loads, THE API_Service SHALL fetch aggregated metrics from the `/api/dashboard/stats` endpoint.
3. WHILE data is being fetched, THE Dashboard SHALL display a loading skeleton in place of each summary card and chart.
4. IF the API_Service returns an error, THEN THE Dashboard SHALL display an error message with a retry button.
5. THE Dashboard SHALL render a line chart showing daily revenue over the last 30 days.
6. THE Dashboard SHALL render a bar chart showing order counts grouped by status (pending, processing, shipped, delivered, cancelled).
7. THE Dashboard SHALL be responsive and render correctly on viewports 1024px wide and above.

---

### Requirement 2: Order Management Page

**User Story:** As an Admin, I want to view, create, edit, and filter orders, so that I can manage the store's order lifecycle efficiently.

#### Acceptance Criteria

1. THE Dashboard SHALL display all orders in a DataTable with columns: Order ID, Customer Name, Status, Total Amount, and Created Date.
2. WHEN the Order Management page loads, THE API_Service SHALL fetch orders from the `/api/orders` endpoint with support for page, limit, status, and date range query parameters.
3. WHEN an Admin enters text in the search bar, THE Order_Management_Page SHALL filter the displayed orders by Order ID or Customer Name within 300ms of the last keystroke.
4. WHEN an Admin selects a status filter, THE API_Service SHALL re-fetch orders with the selected status parameter applied.
5. WHEN an Admin selects a date range, THE API_Service SHALL re-fetch orders with the startDate and endDate parameters applied.
6. WHEN an Admin clicks "View Details" on an order row, THE Modal SHALL display the full order details including line items, shipping address, and payment status.
7. WHEN an Admin clicks "Edit" on an order row, THE Modal SHALL display a pre-populated form with the order's current values.
8. WHEN an Admin submits the edit form, THE Validator SHALL validate all fields against the Order schema before THE API_Service sends a PATCH request to `/api/orders/{id}`.
9. IF the Validator detects invalid fields, THEN THE Modal SHALL display inline error messages for each invalid field without closing.
10. WHEN an Admin clicks "Create Order", THE Modal SHALL display an empty order form.
11. WHEN an Admin submits the create form, THE Validator SHALL validate all fields and THE API_Service SHALL send a POST request to `/api/orders`.
12. THE Order_Management_Page SHALL display a Pagination component that updates the DataTable when the Admin navigates between pages.

---

### Requirement 3: Product Management Page

**User Story:** As an Admin, I want to view, create, edit, and filter products, so that I can maintain an accurate and up-to-date product catalog.

#### Acceptance Criteria

1. THE Dashboard SHALL display all products in a DataTable with columns: Product ID, Name, Category, Price, Stock, and Status.
2. WHEN the Product Management page loads, THE API_Service SHALL fetch products from the `/api/products` endpoint with support for page, limit, category, minPrice, and maxPrice query parameters.
3. WHEN an Admin enters text in the search bar, THE Product_Management_Page SHALL filter displayed products by name or SKU within 300ms of the last keystroke.
4. WHEN an Admin selects a category filter, THE API_Service SHALL re-fetch products with the selected category parameter applied.
5. WHEN an Admin sets a price range filter, THE API_Service SHALL re-fetch products with minPrice and maxPrice parameters applied.
6. WHEN an Admin clicks "View Details" on a product row, THE Modal SHALL display full product details including images, description, and inventory breakdown.
7. WHEN an Admin clicks "Edit" on a product row, THE Modal SHALL display a pre-populated form with the product's current values.
8. WHEN an Admin submits the edit form, THE Validator SHALL validate all fields against the Product schema before THE API_Service sends a PATCH request to `/api/products/{id}`.
9. IF the Validator detects invalid fields, THEN THE Modal SHALL display inline error messages for each invalid field without closing.
10. WHEN an Admin clicks "Create Product", THE Modal SHALL display an empty product form.
11. WHEN an Admin submits the create form, THE Validator SHALL validate all fields and THE API_Service SHALL send a POST request to `/api/products`.
12. THE Product_Management_Page SHALL display a Pagination component that updates the DataTable when the Admin navigates between pages.

---

### Requirement 4: User Management Page

**User Story:** As an Admin, I want to view, create, edit, and filter user accounts, so that I can manage customer and staff access effectively.

#### Acceptance Criteria

1. THE Dashboard SHALL display all users in a DataTable with columns: User ID, Name, Email, Role, and Created Date.
2. WHEN the User Management page loads, THE API_Service SHALL fetch users from the `/api/users` endpoint with support for page, limit, role, and date range query parameters.
3. WHEN an Admin enters text in the search bar, THE User_Management_Page SHALL filter displayed users by name or email within 300ms of the last keystroke.
4. WHEN an Admin selects a role filter, THE API_Service SHALL re-fetch users with the selected role parameter applied.
5. WHEN an Admin selects a created date range, THE API_Service SHALL re-fetch users with startDate and endDate parameters applied.
6. WHEN an Admin clicks "View Details" on a user row, THE Modal SHALL display the full user profile including contact details, role, and order history summary.
7. WHEN an Admin clicks "Edit" on a user row, THE Modal SHALL display a pre-populated form with the user's current values.
8. WHEN an Admin submits the edit form, THE Validator SHALL validate all fields against the User schema before THE API_Service sends a PATCH request to `/api/users/{id}`.
9. IF the Validator detects invalid fields, THEN THE Modal SHALL display inline error messages for each invalid field without closing.
10. WHEN an Admin clicks "Create User", THE Modal SHALL display an empty user form.
11. WHEN an Admin submits the create form, THE Validator SHALL validate all fields and THE API_Service SHALL send a POST request to `/api/users`.
12. THE User_Management_Page SHALL display a Pagination component that updates the DataTable when the Admin navigates between pages.

---

### Requirement 5: Reusable Component Library

**User Story:** As a developer, I want a set of configurable, reusable UI components, so that I can build consistent interfaces across all pages without duplicating code.

#### Acceptance Criteria

1. THE DataTable component SHALL accept a `columns` prop defining column keys, labels, and optional render functions, and a `data` prop containing the row records.
2. THE Modal component SHALL accept `isOpen`, `onClose`, `title`, and `children` props, and SHALL trap focus within the modal while open.
3. THE TextInput, SelectInput, and DatePicker components SHALL accept `name`, `label`, `error`, and `register` props compatible with React Hook Form.
4. THE Pagination component SHALL accept `currentPage`, `totalPages`, and `onPageChange` props and SHALL render page navigation controls.
5. THE SearchBar component SHALL accept an `onSearch` callback prop and SHALL debounce input by 300ms before invoking the callback.
6. WHERE a component receives an `isLoading` prop set to true, THE component SHALL render a skeleton or spinner in place of its content.
7. THE DataTable component SHALL accept an optional `onRowAction` prop that renders an actions column with configurable action buttons per row.

---

### Requirement 6: API Service Layer

**User Story:** As a developer, I want a centralized API service layer, so that all data fetching is consistent, testable, and easy to maintain.

#### Acceptance Criteria

1. THE API_Service SHALL read the base URL from the `NEXT_PUBLIC_API_BASE_URL` environment variable.
2. THE API_Service SHALL expose typed async functions for each resource: `getOrders`, `getOrderById`, `createOrder`, `updateOrder`, `getProducts`, `getProductById`, `createProduct`, `updateProduct`, `getUsers`, `getUserById`, `createUser`, `updateUser`, and `getDashboardStats`.
3. WHEN an API_Service function receives a non-2xx HTTP response, THE API_Service SHALL throw a typed `ApiError` containing the status code and message.
4. THE API_Service SHALL support mock data responses when `NEXT_PUBLIC_USE_MOCK_API` is set to `true`, returning realistic sample data for all endpoints.
5. THE API_Service SHALL include TypeScript interfaces for all request and response payloads.

---

### Requirement 7: State Management

**User Story:** As a developer, I want global state management for each feature domain, so that data is shared efficiently across components without prop drilling.

#### Acceptance Criteria

1. THE Store SHALL maintain separate slices or stores for orders, products, users, and dashboard metrics.
2. WHEN an API_Service call completes successfully, THE Store SHALL update the relevant slice with the returned data.
3. WHEN an API_Service call is in progress, THE Store SHALL set a `loading` flag to `true` for the relevant slice.
4. WHEN an API_Service call fails, THE Store SHALL store the error message in the relevant slice and set `loading` to `false`.
5. THE Store SHALL expose selector hooks (e.g., `useOrdersStore`, `useProductsStore`) for components to subscribe to specific slices.

---

### Requirement 8: Application Architecture and Performance

**User Story:** As a developer, I want a clean, modular folder structure and performance best practices, so that the codebase is scalable and maintainable.

#### Acceptance Criteria

1. THE application SHALL organize code into the following top-level directories: `app/`, `components/`, `features/`, `services/`, `store/`, `hooks/`, `utils/`, and `types/`.
2. THE application SHALL use Next.js Server Components for initial page data fetching where the route does not require client-side interactivity.
3. THE application SHALL use Next.js dynamic imports with `{ ssr: false }` for chart components to prevent server-side rendering errors.
4. THE application SHALL define all environment variables in a `.env.local.example` file documenting required keys and their purpose.
5. WHEN a DataTable contains more than 100 rows, THE DataTable SHALL use windowed rendering to render only visible rows.
