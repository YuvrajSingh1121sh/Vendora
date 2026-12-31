import { useCallback, useState } from 'react';
import {
  Alert, Button, ConfirmDialog, DataTable, EmptyState, ErrorState, FilterTabs, Icon,
  LoadingState, PageHeader, SearchInput, StatusBadge,
} from '../../components/ui';
import { useAsync } from '../../hooks/useAsync';
import { matchesSearch } from '../../utils/search';
import { getErrorMessage } from '../../services/api';
import { getCustomers, setUserActive } from '../../services/adminService';
import { formatDate, formatNumber } from '../../utils/format';

// Admin: every customer account, with deactivate / reactivate (task 11).
export const CustomersPage = () => {
  const loadCustomers = useCallback(() => getCustomers(), []);
  const { status, data, error, reload, setData } = useAsync(loadCustomers);
  const [filter, setFilter] = useState('all');
  const [query, setQuery] = useState('');
  const [busyId, setBusyId] = useState(null);
  const [toDeactivate, setToDeactivate] = useState(null);
  const [message, setMessage] = useState(null);

  const customers = data?.customers || [];
  const visible = customers.filter(
        (c) =>
          (filter === 'all' || (filter === 'active' ? c.isActive : !c.isActive)) && matchesSearch(query, c.name, c.email),
      );

  const tabs = [
    { value: 'all', label: 'All', count: customers.length },
    { value: 'active', label: 'Active', count: customers.filter((c) => c.isActive).length },
    { value: 'inactive', label: 'Deactivated', count: customers.filter((c) => !c.isActive).length },
  ];

  const toggle = async (customer) => {
    setBusyId(customer.id);
    setMessage(null);
    try {
      const { user } = await setUserActive(customer.id, !customer.isActive);
      setData((current) => ({ ...current, customers: current.customers.map((c) => (c.id === user.id ? { ...c, ...user } : c)) }));
      setMessage({ type: 'success', text: `${customer.name} was ${user.isActive ? 'reactivated' : 'deactivated'}.` });
    } catch (err) {
      setMessage({ type: 'error', text: getErrorMessage(err, "Couldn't update the customer.") });
    } finally {
      setBusyId(null);
      setToDeactivate(null);
    }
  };

  const columns = [
    {
      key: 'name',
      header: 'Customer',
      render: (c) => (
        <div className="min-w-0">
          <p className="font-semibold text-slate-900">{c.name}</p>
          <p className="truncate text-xs text-slate-500">{c.email}</p>
        </div>
      ),
    },
    { key: 'createdAt', header: 'Joined', render: (c) => formatDate(c.createdAt) },
    { key: 'orderCount', header: 'Orders', render: (c) => formatNumber(c.orderCount) },
    { key: 'status', header: 'Status', render: (c) => <StatusBadge status={c.isActive ? 'active' : 'inactive'} label={c.isActive ? 'Active' : 'Deactivated'} /> },
    {
      key: 'actions',
      header: '',
      render: (c) => (
        <div className="flex justify-end">
          <Button
            size="sm"
            variant={c.isActive ? 'ghost' : 'secondary'}
            className={c.isActive ? 'text-red-600 hover:bg-red-50' : ''}
            loading={busyId === c.id && !toDeactivate}
            onClick={() => (c.isActive ? setToDeactivate(c) : toggle(c))}
          >
            {c.isActive ? 'Deactivate' : 'Reactivate'}
          </Button>
        </div>
      ),
    },
  ];

  return (
    <>
      <PageHeader title="Customers" description="Everyone who shops on Vendora." />

      {message && (
        <div className="mb-4">
          <Alert variant={message.type} onClose={() => setMessage(null)}>
            {message.text}
          </Alert>
        </div>
      )}

      {status === 'loading' && <LoadingState label="Loading customers…" />}
      {status === 'error' && <ErrorState error={error} title="We couldn't load customers" onRetry={reload} />}
      {status === 'success' && customers.length === 0 && (
        <EmptyState icon={<Icon name="users" />} title="No customers yet" message="Customer accounts appear here when people sign up." />
      )}

      {status === 'success' && customers.length > 0 && (
        <>
          <div className="mb-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <FilterTabs tabs={tabs} value={filter} onChange={setFilter} label="Filter customers" />
            <SearchInput value={query} onChange={setQuery} placeholder="Search name or email" />
          </div>
          <p className="mb-3 text-sm text-slate-500" aria-live="polite">
            Showing {visible.length} of {customers.length} customers
          </p>
          {visible.length === 0 ? (
            <EmptyState title="No customers match" message="Try another word or a different filter." />
          ) : (
            <DataTable caption="Customers" columns={columns} rows={visible} />
          )}
        </>
      )}

      <ConfirmDialog
        open={Boolean(toDeactivate)}
        title="Deactivate this customer?"
        message={toDeactivate ? `${toDeactivate.name} won't be able to sign in or place orders until you reactivate them.` : ''}
        confirmLabel="Deactivate"
        loading={Boolean(toDeactivate) && busyId === toDeactivate?.id}
        onConfirm={() => toggle(toDeactivate)}
        onCancel={() => setToDeactivate(null)}
      />
    </>
  );
};
