import { useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Alert, Button, Card, DataTable, EmptyState, ErrorState, Icon, PageHeader, StatCard, StatusBadge } from '../../components/ui';
import { useAuth } from '../../hooks/useAuth';
import { useAsync } from '../../hooks/useAsync';
import { getVendorStats } from '../../services/vendorService';
import { formatDate, formatNumber, formatPrice } from '../../utils/format';

// The vendor's home page: their numbers at a glance and their latest orders (tasks 6 and 13).
export const VendorDashboard = () => {
  const { user } = useAuth();
  // useAsync runs getVendorStats() once and tells us when it's loading, done or failed.
  const loadStats = useCallback(() => getVendorStats(), []);
  const { status, data, error, reload } = useAsync(loadStats);
  const loading = status === 'loading';
  const stats = data?.stats || {};

  return (
    <>
      <PageHeader
        title={`Welcome back, ${user?.name || 'Vendor'}`}
        description="Here's how your store is doing."
        action={
          <Button to="/vendor/products/new">
            <Icon name="plus" className="h-4 w-4" />
            Add product
          </Button>
        }
      />

      <div className="mb-6 flex items-center gap-2 text-sm text-slate-600">
        Account status: <StatusBadge status={user?.vendorStatus || 'approved'} />
      </div>

      {status === 'error' ? (
        <ErrorState error={error} title="We couldn't load your dashboard" onRetry={reload} />
      ) : (
        <>
          {/* Numbers show a grey bar while loading, never a misleading 0 */}
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard label="Products" value={formatNumber(stats.totalProducts)} hint={`${formatNumber(stats.approvedProducts)} live`} icon={<Icon name="box" />} loading={loading} />
            <StatCard label="Awaiting approval" value={formatNumber(stats.pendingProducts)} hint="Products the admin is reviewing" icon={<Icon name="clock" />} tone="amber" loading={loading} />
            <StatCard label="Open orders" value={formatNumber(stats.openOrders)} hint={`${formatNumber(stats.totalOrders)} orders in total`} icon={<Icon name="cart" />} loading={loading} />
            <StatCard label="Revenue received" value={formatPrice(stats.revenue)} hint="Paid orders only" icon={<Icon name="money" />} tone="green" loading={loading} />
          </div>

          {!loading && stats.lowStockProducts > 0 && (
            <div className="mt-6">
              <Alert variant="warning" title={`${stats.lowStockProducts} product${stats.lowStockProducts === 1 ? ' is' : 's are'} low on stock`}>
                Products with 5 or fewer left.{' '}
                <Link to="/vendor/products" className="font-semibold underline">
                  Update stock
                </Link>
              </Alert>
            </div>
          )}

          <div className="mt-6">
            <Card title="Recent orders" action={<Button to="/vendor/orders" variant="ghost" size="sm">View all</Button>} padded={false}>
              {loading ? (
                <div className="space-y-3 p-5">
                  {[1, 2, 3].map((n) => (
                    <div key={n} className="h-10 animate-pulse rounded bg-slate-100" />
                  ))}
                </div>
              ) : data.recentOrders.length === 0 ? (
                <div className="p-5">
                  <EmptyState title="No orders yet" message="When customers buy your products, their orders appear here." />
                </div>
              ) : (
                <div className="p-3 sm:p-0 [&>div]:rounded-none [&>div]:border-0 [&>div]:shadow-none">
                  <DataTable
                    caption="Recent orders"
                    rows={data.recentOrders}
                    columns={[
                      { key: 'orderNumber', header: 'Order', render: (o) => <span className="font-semibold text-slate-900">{o.orderNumber}</span> },
                      { key: 'customerName', header: 'Customer' },
                      { key: 'createdAt', header: 'Date', render: (o) => formatDate(o.createdAt) },
                      { key: 'total', header: 'Total', render: (o) => formatPrice(o.total) },
                      { key: 'status', header: 'Status', render: (o) => <StatusBadge status={o.status} /> },
                    ]}
                  />
                </div>
              )}
            </Card>
          </div>
        </>
      )}
    </>
  );
};
