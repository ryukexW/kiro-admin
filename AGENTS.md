<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

---

# Project Context for AI Agents

## What this project is

An Admin Dashboard for a fashion e-commerce store. Built with Next.js (App Router), TypeScript, TailwindCSS, Zustand, React Hook Form + Zod, and Recharts.

Full spec is in `.kiro/specs/admin-dashboard/` — read `requirements.md`, `design.md`, and `tasks.md` before making changes.

## Folder structure

```
app/(admin)/          # Admin pages: dashboard, orders, products, users
components/ui/        # Shared UI components (DataTable, Modal, Sidebar, etc.)
features/             # Feature-specific components per domain
  dashboard/
  orders/
  products/
  users/
services/
  api.ts              # Centralized API service layer (real + mock)
  mockData.ts         # In-memory mock data for all endpoints
store/                # Zustand stores per domain
hooks/                # Shared hooks (useDebounce)
types/
  index.ts            # TypeScript interfaces
  schemas.ts          # Zod schemas (used with zodResolver)
```

## Key conventions

- **Mock mode**: set `NEXT_PUBLIC_USE_MOCK_API=true` in `.env.local` to use mock data without a real API
- **API base URL**: set via `NEXT_PUBLIC_API_BASE_URL` in `.env.local`
- **Forms**: always use React Hook Form + `zodResolver` with schemas from `types/schemas.ts`
- **State**: each domain has its own Zustand store in `store/` — do not use local state for server data
- **Charts**: must use `next/dynamic` with `{ ssr: false }` to avoid SSR errors
- **DataTable**: activates `@tanstack/react-virtual` windowed rendering when `data.length > 100`
- **Sidebar**: `components/ui/Sidebar.tsx` — rendered in `app/(admin)/layout.tsx`

## Routes

| URL          | File                              |
|--------------|-----------------------------------|
| `/`          | `app/page.tsx`                    |
| `/dashboard` | `app/(admin)/dashboard/page.tsx`  |
| `/orders`    | `app/(admin)/orders/page.tsx`     |
| `/products`  | `app/(admin)/products/page.tsx`   |
| `/users`     | `app/(admin)/users/page.tsx`      |

## Testing

- Test runner: **Vitest**
- Property-based tests use **@fast-check/vitest**
- Run tests: `node node_modules/vitest/vitest.mjs run`
- Test files live alongside source in `__tests__/` subdirectories

## Environment variables

See `.env.local.example` for all required keys.
