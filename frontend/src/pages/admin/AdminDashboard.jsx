import { useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Card, ErrorState, Icon, PageHeader, StatCard } from '../../components/ui';
import { useAsync } from '../../hooks/useAsync';
import { getAdminStats } from '../../services/adminService';
import { formatNumber, formatPrice } from '../../utils/format';

// The admin's overview: marketplace numbers plus what needs reviewing (task 13).
export const AdminDashboard = () => {
  const loadStats = useCallback(() => getAdminStats(), []);
  const { status, data, error, reload } = useAsync(loadStats);
  const loading = status === 'loading';
  const s = data?.stats || {};

  const todo = [
    { to: '/admin/vendors', count: s.pendingVendors, label: 'vendor applications to review', icon: 'store' },
    { to: '/admin/products', count: s.pendingProducts, label: 'products waiting for approval', icon: 'box' },
  ];

  return (
    <>
      <PageHeader title="Admin dashboard" description="An overview of the whole Vendora marketplace." />

      {status === 'error' ? (
        <ErrorState error={error} title="We couldn't load the dashboard" onRetry={reload} />
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard label="Customers" value={formatNumber(s.totalCustomers)} icon={<Icon name="users" />} loading={loading} />
            <StatCard label="Approved vendors" value={formatNumber(s.totalVendors)} hint={`${formatNumber(s.pendingVendors)} waiting`} icon={<Icon name="store" />} loading={loading} />
            <StatCard label="Live products" value={formatNumber(s.totalProducts)} hint={`${formatNumber(s.pendingProducts)} waiting`} icon={<Icon name="box" />} loading={loading} />
            <StatCard label="Paid revenue" value={formatPrice(s.revenue)} hint={`${formatNumber(s.totalOrders)} orders`} icon={<Icon name="money" />} tone="green" loading={loading} />
          </div>

          <div className="mt-6">
            <Card title="Needs your attention">
              {loading ? (
                <div className="grid gap-3 sm:grid-cols-2">
                  {[1, 2].map((n) => (
                    <div key={n} className="h-20 animate-pulse rounded-lg bg-slate-100" />
                  ))}
                </div>
              ) : (
                <div className="grid gap-3 sm:grid-cols-2">
                  {todo.map((item) => (
                    <Link
                      key={item.to}
                      to={item.to}
                      className={`flex items-center gap-4 rounded-lg border p-4 transition-colors hover:border-brand-500 ${item.count > 0 ? 'border-amber-200 bg-amber-50' : 'border-slate-200'}`}
                    >
                      <span className={`flex h-11 w-11 flex-none items-center justify-center rounded-lg ${item.count > 0 ? 'bg-amber-100 text-amber-700' : 'bg-slate-100 text-slate-500'}`}>
                        <Icon name={item.icon} />
                      </span>
                      <span className="min-w-0">
                        <span className="block text-2xl font-bold text-slate-900">{formatNumber(item.count)}</span>
                        <span className="block text-sm text-slate-600">{item.label}</span>
                      </span>
                    </Link>
                  ))}
                </div>
              )}
            </Card>
          </div>
        </>
      )}
    </>
  );
};
