# Vendor and admin API contract (frontend expectations)

The vendor and admin screens call the endpoints below. Until they exist, the frontend
answers from stand-in data (`VITE_USE_MOCKS=true`), which follows exactly these shapes.
**Backend owners: please match these, or tell the frontend owner what to change.**

Every response uses the existing envelope from `backend/src/controllers/authController.js`:

```json
{ "success": true, "message": "…", "data": { … } }
```

Errors: `{ "success": false, "message": "…" }`, plus `errors: [{ field, message }]` for validation (400).

## Security rules (quality checks)

- Every `/api/vendor/*` route: `authenticate` + `authorize('vendor')`. The vendor is **always**
  `req.user.id`, never an id sent by the browser. Asking for another vendor's product or order
  answers **404** (not 403), so its existence isn't revealed.
- Every `/api/admin/*` route: `authenticate` + `authorize('admin')`.

## Shared

| Method | Path | Returns `data` |
| --- | --- | --- |
| GET | `/api/categories` | `{ categories: [Category] }` |

## Vendor (`authorize('vendor')`)

| Method | Path | Body | Returns `data` |
| --- | --- | --- | --- |
| GET | `/api/vendor/stats` | | `{ stats: { totalProducts, approvedProducts, pendingProducts, lowStockProducts, totalOrders, openOrders, revenue }, recentOrders: [Order] }` |
| GET | `/api/vendor/products` | | `{ products: [Product] }` (this vendor only) |
| GET | `/api/vendor/products/:id` | | `{ product }` or 404 |
| POST | `/api/vendor/products` | `{ name, description, price, stock, categoryId, imageUrl }` | `{ product }` with `status: "pending"` |
| PATCH | `/api/vendor/products/:id` | same as POST | `{ product }`, status back to `"pending"` for re-review |
| DELETE | `/api/vendor/products/:id` | | `{}` |
| GET | `/api/vendor/orders` | | `{ orders: [Order] }`: only this vendor's part of each order |
| PATCH | `/api/vendor/orders/:id/status` | `{ status }` | `{ order }` |

Order status moves one step at a time: `pending → processing → shipped → delivered`, and
`pending` or `processing` → `cancelled`. Anything else answers 400.
Cash on Delivery orders become `paymentStatus: "paid"` when delivered.

## Admin (`authorize('admin')`)

| Method | Path | Body | Returns `data` |
| --- | --- | --- | --- |
| GET | `/api/admin/stats` | | `{ stats: { totalCustomers, totalVendors, pendingVendors, totalProducts, pendingProducts, totalOrders, revenue, totalCategories } }` |
| GET | `/api/admin/vendors` | | `{ vendors: [User + productCount] }` |
| PATCH | `/api/admin/vendors/:id/status` | `{ status: "approved" \| "rejected" }` | `{ vendor }` |
| GET | `/api/admin/products` | | `{ products: [Product] }` (all vendors) |
| PATCH | `/api/admin/products/:id/status` | `{ status: "approved" \| "rejected", reason }` (reason required to reject) | `{ product }` |
| GET | `/api/admin/customers` | | `{ customers: [User + orderCount] }` |
| PATCH | `/api/admin/users/:id/active` | `{ isActive }` | `{ user }` (an admin can't deactivate themselves) |
| GET | `/api/admin/categories` | | `{ categories: [Category + productCount] }` |
| POST | `/api/admin/categories` | `{ name, description }` | `{ category }` (409 if the name exists) |
| PATCH | `/api/admin/categories/:id` | `{ name, description }` | `{ category }` |
| DELETE | `/api/admin/categories/:id` | | `{}` (409 while it still has products) |

## Shapes

```text
User:     { id, name, email, role, vendorStatus, isActive, createdAt }
Category: { id, name, description, createdAt }
Product:  { id, vendorId, vendorName, name, description, price, stock, categoryId, categoryName,
            imageUrl, status: "pending" | "approved" | "rejected", rejectionReason, createdAt }
Order:    { id, orderNumber, customerName, shippingCity, items: [{ productId, name, quantity, price }],
            total, paymentMethod: "cod" | "card", paymentStatus: "pending" | "paid",
            status: "pending" | "processing" | "shipped" | "delivered" | "cancelled", createdAt }
```

`id` may be MongoDB's `_id` as a string. Payment is Cash on Delivery or simulated card only (no Razorpay).
