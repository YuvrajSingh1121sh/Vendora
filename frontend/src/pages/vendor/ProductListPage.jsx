import { useCallback, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  Alert, Button, ConfirmDialog, DataTable, EmptyState, ErrorState, FilterTabs, Icon,
  LoadingState, PageHeader, SearchInput, StatusBadge,
} from '../../components/ui';
import { useAsync } from '../../hooks/useAsync';
import { matchesSearch } from '../../utils/search';
import { getErrorMessage } from '../../services/api';
import { deleteProduct, getMyProducts } from '../../services/vendorService';
import { formatNumber, formatPrice } from '../../utils/format';

// The vendor's product table: search, filter by status, edit and delete (task 8).
export const ProductListPage = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const loadProducts = useCallback(() => getMyProducts(), []);
  const { status, data, error, reload, setData } = useAsync(loadProducts);

  const [filter, setFilter] = useState('all');
  const [query, setQuery] = useState('');
  const [toDelete, setToDelete] = useState(null); // the product waiting for "are you sure?"
  const [deleting, setDeleting] = useState(false);
  const [message, setMessage] = useState(location.state?.notice || null);

  const products = data?.products || [];

  // The rows to show: right status tab AND every search word matches.
  const visible = products.filter(
        (p) => (filter === 'all' || p.status === filter) && matchesSearch(query, p.name, p.categoryName),
      );

  const count = (value) => products.filter((p) => p.status === value).length;
  const tabs = [
    { value: 'all', label: 'All', count: products.length },
    { value: 'approved', label: 'Live', count: count('approved') },
    { value: 'pending', label: 'Awaiting approval', count: count('pending') },
    { value: 'rejected', label: 'Rejected', count: count('rejected') },
  ];

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await deleteProduct(toDelete.id);
      // Remove it from the list on screen without reloading everything.
      setData((current) => ({ ...current, products: current.products.filter((p) => p.id !== toDelete.id) }));
      setMessage({ type: 'success', text: `"${toDelete.name}" was deleted.` });
    } catch (err) {
      setMessage({ type: 'error', text: getErrorMessage(err, "Couldn't delete the product.") });
    } finally {
      setDeleting(false);
      setToDelete(null);
    }
  };

  const columns = [
    {
      key: 'name',
      header: 'Product',
      render: (p) => (
        <div className="min-w-0">
          <p className="font-semibold text-slate-900">{p.name}</p>
          <p className="text-xs text-slate-500">{p.categoryName}</p>
          {p.status === 'rejected' && p.rejectionReason && (
            <p className="mt-1 text-xs text-red-700">Reason: {p.rejectionReason}</p>
          )}
        </div>
      ),
    },
    { key: 'price', header: 'Price', render: (p) => formatPrice(p.price) },
    {
      key: 'stock',
      header: 'Stock',
      render: (p) => (
        <span className={p.stock === 0 ? 'font-semibold text-red-700' : p.stock <= 5 ? 'font-semibold text-amber-700' : ''}>
          {p.stock === 0 ? 'Out of stock' : formatNumber(p.stock)}
        </span>
      ),
    },
    { key: 'status', header: 'Status', render: (p) => <StatusBadge status={p.status} label={p.status === 'approved' ? 'Live' : undefined} /> },
    {
      key: 'actions',
      header: '',
      className: 'text-right',
      render: (p) => (
        <div className="flex justify-end gap-1">
          <Button variant="ghost" size="sm" onClick={() => navigate(`/vendor/products/${p.id}/edit`)} aria-label={`Edit ${p.name}`}>
            <Icon name="edit" className="h-4 w-4" /> Edit
          </Button>
          <Button variant="ghost" size="sm" className="text-red-600 hover:bg-red-50 hover:text-red-700" onClick={() => setToDelete(p)} aria-label={`Delete ${p.name}`}>
            <Icon name="trash" className="h-4 w-4" /> Delete
          </Button>
        </div>
      ),
    },
  ];

  return (
    <>
      <PageHeader
        title="Products"
        description="Everything you sell on Vendora. New and edited products go live once an admin approves them."
        action={
          <Button to="/vendor/products/new">
            <Icon name="plus" className="h-4 w-4" />
            Add product
          </Button>
        }
      />

      {message && (
        <div className="mb-4">
          <Alert variant={message.type} onClose={() => setMessage(null)}>
            {message.text}
          </Alert>
        </div>
      )}

      {status === 'loading' && <LoadingState label="Loading your products…" />}
      {status === 'error' && <ErrorState error={error} title="We couldn't load your products" onRetry={reload} />}

      {status === 'success' && products.length === 0 && (
        <EmptyState
          icon={<Icon name="box" />}
          title="You haven't added any products yet"
          message="Add your first product. It goes live as soon as an admin approves it."
          action={<Button to="/vendor/products/new">Add your first product</Button>}
        />
      )}

      {status === 'success' && products.length > 0 && (
        <>
          <div className="mb-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <FilterTabs tabs={tabs} value={filter} onChange={setFilter} label="Filter products by status" />
            <SearchInput value={query} onChange={setQuery} placeholder="Search products" />
          </div>
          <p className="mb-3 text-sm text-slate-500" aria-live="polite">
            Showing {visible.length} of {products.length} products
          </p>
          {visible.length === 0 ? (
            <EmptyState title="No products match" message="Try another word or a different filter." />
          ) : (
            <DataTable caption="Your products" columns={columns} rows={visible} />
          )}
        </>
      )}

      <ConfirmDialog
        open={Boolean(toDelete)}
        title="Delete this product?"
        message={toDelete ? `"${toDelete.name}" will be removed from Vendora. This can't be undone.` : ''}
        confirmLabel="Delete product"
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setToDelete(null)}
      />
    </>
  );
};
