import { useCallback, useState } from 'react';
import {
  Alert, Badge, Button, ConfirmDialog, DataTable, EmptyState, ErrorState, FilterTabs, Icon,
  LoadingState, PageHeader, SearchInput, StatusBadge,
} from '../../components/ui';
import { useAsync } from '../../hooks/useAsync';
import { matchesSearch } from '../../utils/search';
import { getErrorMessage } from '../../services/api';
import { ORDER_NEXT_STATUS, getMyOrders, updateOrderStatus } from '../../services/vendorService';
import { formatDate, formatPrice, humanize } from '../../utils/format';

// The vendor's orders: only the items customers bought from THIS vendor (task 12).
// The vendor moves each order along: pending -> processing -> shipped -> delivered.

const ACTION_LABEL = {
  processing: 'Accept order',
  shipped: 'Mark as shipped',
  delivered: 'Mark as delivered',
  cancelled: 'Cancel order',
};

const PAYMENT_LABEL = { cod: 'Cash on Delivery', card: 'Card (simulated)' };

export const VendorOrdersPage = () => {
  const loadOrders = useCallback(() => getMyOrders(), []);
  const { status, data, error, reload, setData } = useAsync(loadOrders);
  const [filter, setFilter] = useState('all');
  const [query, setQuery] = useState('');
  const [busyId, setBusyId] = useState(null);
  const [toCancel, setToCancel] = useState(null);
  const [message, setMessage] = useState(null);

  const orders = data?.orders || [];

  const visible = orders.filter(
        (o) =>
          (filter === 'all' || o.status === filter) &&
          matchesSearch(query, o.orderNumber, o.customerName, o.items.map((i) => i.name).join(' ')),
      );

  const tabs = ['all', 'pending', 'processing', 'shipped', 'delivered', 'cancelled'].map((value) => ({
    value,
    label: value === 'all' ? 'All' : humanize(value),
    count: value === 'all' ? orders.length : orders.filter((o) => o.status === value).length,
  }));

  const changeStatus = async (order, next) => {
    setBusyId(order.id);
    setMessage(null);
    try {
      const { order: updated } = await updateOrderStatus(order.id, next);
      setData((current) => ({ ...current, orders: current.orders.map((o) => (o.id === updated.id ? updated : o)) }));
      setMessage({ type: 'success', text: `${updated.orderNumber} is now ${updated.status}.` });
    } catch (err) {
      setMessage({ type: 'error', text: getErrorMessage(err, "Couldn't update the order.") });
    } finally {
      setBusyId(null);
      setToCancel(null);
    }
  };

  const columns = [
    {
      key: 'orderNumber',
      header: 'Order',
      render: (o) => (
        <div>
          <p className="whitespace-nowrap font-semibold text-slate-900">{o.orderNumber}</p>
          <p className="whitespace-nowrap text-xs text-slate-500">{formatDate(o.createdAt)}</p>
        </div>
      ),
    },
    {
      key: 'customerName',
      header: 'Customer',
      render: (o) => (
        <div>
          <p>{o.customerName}</p>
          {o.shippingCity && <p className="text-xs text-slate-500">{o.shippingCity}</p>}
        </div>
      ),
    },
    {
      key: 'items',
      header: 'Items',
      render: (o) => (
        <ul className="space-y-0.5">
          {o.items.map((item) => (
            <li key={item.productId}>
              {item.quantity} × {item.name}
            </li>
          ))}
        </ul>
      ),
    },
    { key: 'total', header: 'Total', render: (o) => <span className="font-semibold">{formatPrice(o.total)}</span> },
    {
      key: 'payment',
      header: 'Payment',
      render: (o) => (
        <div className="flex flex-col items-end gap-1 md:items-start">
          <span className="text-xs text-slate-600">{PAYMENT_LABEL[o.paymentMethod] || humanize(o.paymentMethod)}</span>
          <StatusBadge status={o.paymentStatus} label={o.paymentStatus === 'paid' ? 'Paid' : 'Not paid yet'} />
        </div>
      ),
    },
    { key: 'status', header: 'Status', render: (o) => <StatusBadge status={o.status} /> },
    {
      key: 'actions',
      header: '',
      render: (o) => {
        const next = ORDER_NEXT_STATUS[o.status] || [];
        if (next.length === 0) {
          return (
            <div className="flex justify-end md:justify-start">
              <Badge>No action needed</Badge>
            </div>
          );
        }
        return (
          <div className="flex flex-wrap justify-end gap-2 md:justify-start">
            {next.map((step) =>
              step === 'cancelled' ? (
                <Button key={step} size="sm" variant="ghost" className="text-red-600 hover:bg-red-50" disabled={busyId === o.id} onClick={() => setToCancel(o)}>
                  {ACTION_LABEL[step]}
                </Button>
              ) : (
                <Button key={step} size="sm" variant="secondary" loading={busyId === o.id} onClick={() => changeStatus(o, step)}>
                  {ACTION_LABEL[step]}
                </Button>
              ),
            )}
          </div>
        );
      },
    },
  ];

  return (
    <>
      <PageHeader title="Orders" description="Orders for your products. Move each one along as you pack and send it." />

      {message && (
        <div className="mb-4">
          <Alert variant={message.type} onClose={() => setMessage(null)}>
            {message.text}
          </Alert>
        </div>
      )}

      {status === 'loading' && <LoadingState label="Loading your orders…" />}
      {status === 'error' && <ErrorState error={error} title="We couldn't load your orders" onRetry={reload} />}

      {status === 'success' && orders.length === 0 && (
        <EmptyState icon={<Icon name="cart" />} title="No orders yet" message="When customers buy your products, their orders appear here." />
      )}

      {status === 'success' && orders.length > 0 && (
        <>
          <div className="mb-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <FilterTabs tabs={tabs} value={filter} onChange={setFilter} label="Filter orders by status" />
            <SearchInput value={query} onChange={setQuery} placeholder="Search order, customer or item" />
          </div>
          <p className="mb-3 text-sm text-slate-500" aria-live="polite">
            Showing {visible.length} of {orders.length} orders
          </p>
          {visible.length === 0 ? (
            <EmptyState title="No orders match" message="Try another word or a different filter." />
          ) : (
            <DataTable caption="Your orders" columns={columns} rows={visible} />
          )}
        </>
      )}

      <ConfirmDialog
        open={Boolean(toCancel)}
        title="Cancel this order?"
        message={toCancel ? `${toCancel.orderNumber} for ${toCancel.customerName} will be cancelled. The customer will see it as cancelled.` : ''}
        confirmLabel="Cancel order"
        loading={Boolean(toCancel) && busyId === toCancel?.id}
        onConfirm={() => changeStatus(toCancel, 'cancelled')}
        onCancel={() => setToCancel(null)}
      />
    </>
  );
};
