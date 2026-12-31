# Vendora frontend (vendor and admin)

React + Vite + Tailwind CSS. This part covers the **vendor** and **admin** screens.

## Run it

```bash
cd frontend
npm install
cp .env.example .env      # Windows Git Bash works too
npm run dev               # opens on http://localhost:5173
```

`.env` settings:

| Name | Meaning |
| --- | --- |
| `VITE_API_URL` | Backend address, ending in `/api` (default `http://localhost:5000/api`) |
| `VITE_USE_MOCKS` | `true` = stand-in data in the browser, no backend needed. `false` = real backend |

Other commands: `npm test` (16 tests), `npm run build`, `npm run lint`.

## Test accounts (stand-in data only)

| Role | Email | Password |
| --- | --- | --- |
| Admin | admin@vendora.test | Admin@1234 |
| Approved vendor | vendor@vendora.test | Vendor@1234 |
| Second approved vendor | greenleaf@vendora.test | Vendor@1234 |
| Pending vendor | pending@vendora.test | Vendor@1234 |
| Rejected vendor | rejected@vendora.test | Vendor@1234 |

To start the stand-in data again: in the browser console run `localStorage.removeItem('vendora.mockdb.v1')` and refresh.

## Pages

| Address | Who | What |
| --- | --- | --- |
| `/login` | everyone | Sign in (shows email and password errors together) |
| `/vendor/register` | guests | Vendor application |
| `/vendor/status` | everyone | Pending / approved / rejected status |
| `/vendor/dashboard` | approved vendors | Stats, low-stock warning, recent orders |
| `/vendor/products` | approved vendors | Product table: filter, search, edit, delete |
| `/vendor/products/new`, `/vendor/products/:id/edit` | approved vendors | Product form |
| `/vendor/orders` | approved vendors | Orders, with status updates |
| `/admin/dashboard` | admins | Marketplace stats and things to review |
| `/admin/vendors` | admins | Approve, reject, deactivate vendors |
| `/admin/products` | admins | Approve or reject products (reason required) |
| `/admin/customers` | admins | Customer table, deactivate or reactivate |
| `/admin/categories` | admins | Add, edit, delete categories |

`/` is a placeholder until the customer storefront is merged.

## Folders

```text
src/
  components/ui/       shared building blocks: Button, Input, DataTable, Modal, StatCard, states…
  components/layout/   DashboardLayout (sidebar + top bar) and the menu links per role
  context/             AuthProvider: who is signed in
  hooks/               useAuth (read the user), useAsync (loading / success / error)
  routes/              ProtectedRoute (role check), GuestRoute
  services/            api.js (axios), authService, vendorService, adminService, mockDb (stand-in data)
  pages/auth|vendor|admin
  utils/               formatting, search, storage, roles
  test/                Vitest tests
```

The API each screen expects is in [API_CONTRACT.md](./API_CONTRACT.md).
