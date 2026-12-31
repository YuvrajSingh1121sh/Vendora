import { useCallback, useState } from 'react';
import {
  Alert, Button, ConfirmDialog, DataTable, EmptyState, ErrorState, FilterTabs, Icon,
  LoadingState, PageHeader, SearchInput, StatusBadge, Textarea,
} from '../../components/ui';
import { useAsync } from '../../hooks/useAsync';
import { matchesSearch } from '../../utils/search';
import { getErrorMessage } from '../../services/api';
import { getAllProducts, setProductStatus } from '../../services/adminService';
import { formatDate, formatNumber, formatPrice } from '../../utils/format';

// Admin: approve or reject products from every vendor before customers can see them (tasks 10 and 11).
export const ProductsPage = () => {
  const loadProducts = useCallback(() => getAllProducts(), []);
  const { status, data, error, reload, setData } = useAsync(loadProducts);
  const [filter, setFilter] = useState(null);
  const [query, setQuery] = useState('');
  const [busyId, setBusyId] = useState(null);
  const [toReject, setToReject] = useState(null);
  const [reason, setReason] = useState('');
  const [reasonError, setReasonError] = useState('');
  const [message, setMessage] = useState(null);

  const products = data?.products || [];
  const count = (value) => products.filter((p) => p.status === value).length;

  // Until the admin picks a tab: open on "Pending" if anything is waiting, otherwise "All".
  const active = filter ?? (count('pending') > 0 ? 'pending' : 'all');
  const visible = products.filter((p) => (active === 'all' || p.status === active) && matchesSearch(query, p.name, p.vendorName, p.categoryName));

  const tabs = [
    { value: 'pending', label: 'Pending', count: count('pending') },
    { value: 'approved', label: 'Approved', count: count('approved') },
    { value: 'rejected', label: 'Rejected', count: count('rejected') },
    { value: 'all', label: 'All', count: products.length },
  ];

  const update = async (product, next, why = '') => {
    setBusyId(product.id);
    setMessage(null);
    try {
      const { product: updated } = await setProductStatus(product.id, next, why);
      setData((current) => ({ ...current, products: current.products.map((p) => (p.id === updated.id ? updated : p)) }));
      setMessage({ type: 'success', text: `"${product.name}" was ${next}.` });
      setToReject(null);
    } catch (err) {
      setMessage({ type: 'error', text: getErrorMessage(err, "Couldn't update the product.") });
    } finally {
      setBusyId(null);
    }
  };

  const openReject = (product) => {
    setToReject(product);
    setReason('');
    setReasonError('');
  };

  const confirmReject = () => {
    if (reason.trim().length < 5) {
      setReasonError('Tell the vendor what to fix (at least 5 characters).');
      return;
    }
    update(toReject, 'rejected', reason.trim());
  };

  const columns = [
    {
      key: 'name',
      header: 'Product',
      render: (p) => (
        <div className="min-w-0">
          <p className="font-semibold text-slate-900">{p.name}</p>
          <p className="text-xs text-slate-500">{p.categoryName}</p>
          {p.description && <p className="mt-1 hidden max-w-sm text-xs text-slate-500 md:line-clamp-2">{p.description}</p>}
        </div>
      ),
    },
    { key: 'vendorName', header: 'Vendor' },
    { key: 'price', header: 'Price', render: (p) => formatPrice(p.price) },
    { key: 'stock', header: 'Stock', render: (p) => formatNumber(p.stock) },
    { key: 'createdAt', header: 'Submitted', render: (p) => formatDate(p.createdAt), mobileHidden: true },
    {
      key: 'status',
      header: 'Status',
      render: (p) => (
        <div className="flex flex-col items-end gap-1 md:items-start">
          <StatusBadge status={p.status} />
          {p.status === 'rejected' && p.rejectionReason && <span className="text-xs text-red-700">{p.rejectionReason}</span>}
        </div>
      ),
    },
    {
      key: 'actions',
      header: '',
      render: (p) => (
        <div className="flex flex-wrap justify-end gap-2">
          {p.status !== 'approved' && (
            <Button size="sm" variant="success" loading={busyId === p.id} onClick={() => update(p, 'approved')}>
              <Icon name="check" className="h-4 w-4" /> Approve
            </Button>
          )}
          {p.status !== 'rejected' && (
            <Button size="sm" variant="secondary" disabled={busyId === p.id} onClick={() => openReject(p)}>
              Reject
            </Button>
          )}
        </div>
      ),
    },
  ];

  return (
    <>
      <PageHeader title="Products" description="Products from every vendor. Only approved products are shown to customers." />

      {message && (
        <div className="mb-4">
          <Alert variant={message.type} onClose={() => setMessage(null)}>
            {message.text}
          </Alert>
        </div>
      )}

      {status === 'loading' && <LoadingState label="Loading products…" />}
      {status === 'error' && <ErrorState error={error} title="We couldn't load products" onRetry={reload} />}
      {status === 'success' && products.length === 0 && (
        <EmptyState icon={<Icon name="box" />} title="No products yet" message="Products appear here when vendors add them." />
      )}

      {status === 'success' && products.length > 0 && (
        <>
          <div className="mb-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <FilterTabs tabs={tabs} value={active} onChange={setFilter} label="Filter products by status" />
            <SearchInput value={query} onChange={setQuery} placeholder="Search product, vendor or category" />
          </div>
          <p className="mb-3 text-sm text-slate-500" aria-live="polite">
            Showing {visible.length} of {products.length} products
          </p>
          {visible.length === 0 ? (
            <EmptyState
              title={active === 'pending' && !query ? 'Nothing waiting for approval' : 'No products match'}
              message={active === 'pending' && !query ? "You're all caught up." : 'Try another word or a different filter.'}
            />
          ) : (
            <DataTable caption="All products" columns={columns} rows={visible} />
          )}
        </>
      )}

      <ConfirmDialog
        open={Boolean(toReject)}
        title="Reject this product?"
        confirmLabel="Reject product"
        loading={Boolean(toReject) && busyId === toReject?.id}
        onConfirm={confirmReject}
        onCancel={() => setToReject(null)}
      >
        <p className="mb-3">
          &ldquo;{toReject?.name}&rdquo; won't be shown to customers. The vendor sees your reason and can fix it.
        </p>
        <Textarea
          label="Reason for the vendor"
          value={reason}
          onChange={(e) => {
            setReason(e.target.value);
            setReasonError('');
          }}
          error={reasonError}
          rows={3}
          placeholder="e.g. Please add a clear photo of the product."
          required
        />
      </ConfirmDialog>
    </>
  );
};
