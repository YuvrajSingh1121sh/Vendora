import { Navigate, Route, Routes } from 'react-router-dom';
import { DashboardLayout } from './components/layout/DashboardLayout';
import { GuestRoute, ProtectedRoute } from './routes/ProtectedRoute';
import { CustomerHomePlaceholder } from './pages/CustomerHomePlaceholder';
import { NotFoundPage, UnauthorizedPage } from './pages/MessagePage';
import { LoginPage } from './pages/auth/LoginPage';
import { VendorRegisterPage } from './pages/auth/VendorRegisterPage';
import { VendorStatusPage } from './pages/auth/VendorStatusPage';
import { VendorDashboard } from './pages/vendor/VendorDashboard';
import { ProductListPage } from './pages/vendor/ProductListPage';
import { ProductFormPage } from './pages/vendor/ProductFormPage';
import { VendorOrdersPage } from './pages/vendor/VendorOrdersPage';
import { AdminDashboard } from './pages/admin/AdminDashboard';
import { VendorsPage } from './pages/admin/VendorsPage';
import { ProductsPage } from './pages/admin/ProductsPage';
import { CustomersPage } from './pages/admin/CustomersPage';
import { CategoriesPage } from './pages/admin/CategoriesPage';

// The map of the app: which address shows which page, and who may open it.
export const App = () => (
  <Routes>
    <Route path="/" element={<CustomerHomePlaceholder />} />

    {/* Only for people who are NOT signed in */}
    <Route element={<GuestRoute />}>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/vendor/register" element={<VendorRegisterPage />} />
    </Route>
    <Route path="/vendor/status" element={<VendorStatusPage />} />

    {/* Vendors only (task 5): approved vendors, inside the dashboard layout */}
    <Route element={<ProtectedRoute roles={['vendor']} />}>
      <Route element={<DashboardLayout />}>
        <Route path="/vendor" element={<Navigate to="/vendor/dashboard" replace />} />
        <Route path="/vendor/dashboard" element={<VendorDashboard />} />
        <Route path="/vendor/products" element={<ProductListPage />} />
        <Route path="/vendor/products/new" element={<ProductFormPage />} />
        <Route path="/vendor/products/:id/edit" element={<ProductFormPage />} />
        <Route path="/vendor/orders" element={<VendorOrdersPage />} />
      </Route>
    </Route>

    {/* Admins only */}
    <Route element={<ProtectedRoute roles={['admin']} />}>
      <Route element={<DashboardLayout />}>
        <Route path="/admin" element={<Navigate to="/admin/dashboard" replace />} />
        <Route path="/admin/dashboard" element={<AdminDashboard />} />
        <Route path="/admin/vendors" element={<VendorsPage />} />
        <Route path="/admin/products" element={<ProductsPage />} />
        <Route path="/admin/customers" element={<CustomersPage />} />
        <Route path="/admin/categories" element={<CategoriesPage />} />
      </Route>
    </Route>

    <Route path="/unauthorized" element={<UnauthorizedPage />} />
    <Route path="*" element={<NotFoundPage />} />
  </Routes>
);
