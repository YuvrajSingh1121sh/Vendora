import { useCallback, useState } from 'react';
import {
  Alert, Button, ConfirmDialog, DataTable, EmptyState, ErrorState, FilterTabs, Icon,
  LoadingState, PageHeader, SearchInput, StatusBadge,
} from '../../components/ui';
import { useAsync } from '../../hooks/useAsync';
import { matchesSearch } from '../../utils/search';
import { getErrorMessage } from '../../services/api';
import { getVendors, setUserActive, setVendorStatus } from '../../services/adminService';
import { formatDate, formatNumber } from '../../utils/format';

// Admin: approve or reject vendor applications, and manage existing vendors (tasks 9 and 11).
export const VendorsPage = () => {
  const loadVendors = useCallback(() => getVendors(), []);
  const { status, data, error, reload, setData } = useAsync(loadVendors);
  const [filter, setFilter] = useState(null); // null = not chosen yet
  const [query, setQuery] = useState('');
  const [busyId, setBusyId] = useState(null);
  const [confirm, setConfirm] = useState(null); // { vendor, action }
  const [message, setMessage] = useState(null);

  const vendors = data?.vendors || [];
  const count = (value) => vendors.filter((v) => v.vendorStatus === value).length;

  // Until the admin picks a tab: open on "Pending" if anything is waiting, otherwise "All".
  const active = filter ?? (count('pending') > 0 ? 'pending' : 'all');
  const visible = vendors.filter((v) => (active === 'all' || v.vendorStatus === active) && matchesSearch(query, v.name, v.email));

  const tabs = [
    { value: 'pending', label: 'Pending', count: count('pending') },
    { value: 'approved', label: 'Approved', count: count('approved') },
    { value: 'rejected', label: 'Rejected', count: count('rejected') },
    { value: 'all', label: 'All', count: vendors.length },
  ];

  const replaceVendor = (updated) =>
    setData((current) => ({ ...current, vendors: current.vendors.map((v) => (v.id === updated.id ? { ...v, ...updated } : v)) }));

  const runAction = async (vendor, action) => {
    setBusyId(vendor.id);
    setMessage(null);
    try {
      if (action === 'approve' || action === 'reject') {
        const { vendor: updated } = await setVendorStatus(vendor.id, action === 'approve' ? 'approved' : 'rejected');
        replaceVendor(updated);
        setMessage({ type: 'success', text: `${vendor.name} was ${action === 'approve' ? 'approved' : 'rejected'}.` });
      } else {
        const { user: updated } = await setUserActive(vendor.id, action === 'activate');
        replaceVendor(updated);
        setMessage({ type: 'success', text: `${vendor.name} was ${action === 'activate' ? 'reactivated' : 'deactivated'}.` });
      }
    } catch (err) {
      setMessage({ type: 'error', text: getErrorMessage(err, "Couldn't update the vendor.") });
    } finally {
      setBusyId(null);
      setConfirm(null);
    }
  };

  const columns = [
    {
      key: 'name',
      header: 'Vendor',
      render: (v) => (
        <div className="min-w-0">
          <p className="font-semibold text-slate-900">{v.name}</p>
          <p className="truncate text-xs text-slate-500">{v.email}</p>
        </div>
      ),
    },
    { key: 'createdAt', header: 'Applied', render: (v) => formatDate(v.createdAt) },
    { key: 'productCount', header: 'Products', render: (v) => formatNumber(v.productCount) },
    {
      key: 'status',
      header: 'Status',
      render: (v) => (
        <div className="flex flex-wrap justify-end gap-1 md:justify-start">
          <StatusBadge status={v.vendorStatus} />
          {!v.isActive && <StatusBadge status="inactive" label="Deactivated" />}
        </div>
      ),
    },
    {
      key: 'actions',
      header: '',
      render: (v) => {
        const busy = busyId === v.id;
        return (
          <div className="flex flex-wrap justify-end gap-2">
            {v.vendorStatus !== 'approved' && (
              <Button size="sm" variant="success" loading={busy} onClick={() => runAction(v, 'approve')}>
                <Icon name="check" className="h-4 w-4" /> Approve
              </Button>
            )}
            {v.vendorStatus !== 'rejected' && (
              <Button size="sm" variant="secondary" disabled={busy} onClick={() => setConfirm({ vendor: v, action: 'reject' })}>
                {v.vendorStatus === 'approved' ? 'Revoke approval' : 'Reject'}
              </Button>
            )}
            {v.vendorStatus === 'approved' && (
              <Button size="sm" variant="ghost" disabled={busy} onClick={() => (v.isActive ? setConfirm({ vendor: v, action: 'deactivate' }) : runAction(v, 'activate'))}>
                {v.isActive ? 'Deactivate' : 'Reactivate'}
              </Button>
            )}
          </div>
        );
      },
    },
  ];

  const confirmText = {
    reject: {
      title: 'Reject this vendor?',
      body: (v) => `${v.name} won't be able to sign in or sell on Vendora.`,
      label: 'Reject vendor',
    },
    deactivate: {
      title: 'Deactivate this vendor?',
      body: (v) => `${v.name} will be signed out and can't sign in until you reactivate them.`,
      label: 'Deactivate',
    },
  };
  const dialog = confirm && confirmText[confirm.action];

  return (
    <>
      <PageHeader title="Vendors" description="Review new seller applications and manage approved vendors." />

      {message && (
        <div className="mb-4">
          <Alert variant={message.type} onClose={() => setMessage(null)}>
            {message.text}
          </Alert>
        </div>
      )}

      {status === 'loading' && <LoadingState label="Loading vendors…" />}
      {status === 'error' && <ErrorState error={error} title="We couldn't load vendors" onRetry={reload} />}
      {status === 'success' && vendors.length === 0 && (
        <EmptyState icon={<Icon name="store" />} title="No vendors yet" message="Vendor applications appear here when sellers register." />
      )}

      {status === 'success' && vendors.length > 0 && (
        <>
          <div className="mb-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <FilterTabs tabs={tabs} value={active} onChange={setFilter} label="Filter vendors by status" />
            <SearchInput value={query} onChange={setQuery} placeholder="Search name or email" />
          </div>
          <p className="mb-3 text-sm text-slate-500" aria-live="polite">
            Showing {visible.length} of {vendors.length} vendors
          </p>
          {visible.length === 0 ? (
            <EmptyState
              title={active === 'pending' && !query ? 'No applications waiting' : 'No vendors match'}
              message={active === 'pending' && !query ? "You're all caught up." : 'Try another word or a different filter.'}
            />
          ) : (
            <DataTable caption="Vendors" columns={columns} rows={visible} />
          )}
        </>
      )}

      <ConfirmDialog
        open={Boolean(dialog)}
        title={dialog?.title}
        message={dialog ? dialog.body(confirm.vendor) : ''}
        confirmLabel={dialog?.label}
        loading={Boolean(confirm) && busyId === confirm?.vendor.id}
        onConfirm={() => runAction(confirm.vendor, confirm.action)}
        onCancel={() => setConfirm(null)}
      />
    </>
  );
};
