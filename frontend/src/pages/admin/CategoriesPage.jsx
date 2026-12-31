import { useCallback, useState } from 'react';
import {
  Alert, Button, ConfirmDialog, DataTable, EmptyState, ErrorState, Icon, Input,
  LoadingState, Modal, PageHeader, SearchInput, Textarea,
} from '../../components/ui';
import { useAsync } from '../../hooks/useAsync';
import { matchesSearch } from '../../utils/search';
import { getErrorMessage, getFieldErrors } from '../../services/api';
import { deleteCategory, getAdminCategories, saveCategory } from '../../services/adminService';
import { formatNumber } from '../../utils/format';

// Admin: the product categories vendors choose from. Add, rename and delete (task 11).
export const CategoriesPage = () => {
  const loadCategories = useCallback(() => getAdminCategories(), []);
  const { status, data, error, reload, setData } = useAsync(loadCategories);
  const [query, setQuery] = useState('');
  const [editing, setEditing] = useState(null); // null = closed, {} = new, {id,...} = edit
  const [form, setForm] = useState({ name: '', description: '' });
  const [formErrors, setFormErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [message, setMessage] = useState(null);

  const categories = data?.categories || [];
  const visible = categories.filter((c) => matchesSearch(query, c.name, c.description));

  const openForm = (category = {}) => {
    setEditing(category);
    setForm({ name: category.name || '', description: category.description || '' });
    setFormErrors({});
    setFormError('');
  };

  const handleSave = async (event) => {
    event?.preventDefault();
    if (form.name.trim().length < 2) {
      setFormErrors({ name: 'Name must be at least 2 characters' });
      return;
    }
    setSaving(true);
    setFormError('');
    try {
      const { category } = await saveCategory(editing.id, form);
      setData((current) => {
        const exists = current.categories.some((c) => c.id === category.id);
        const list = exists
          ? current.categories.map((c) => (c.id === category.id ? { ...c, ...category } : c))
          : [...current.categories, { ...category, productCount: 0 }];
        return { ...current, categories: list.sort((a, b) => a.name.localeCompare(b.name)) };
      });
      setMessage({ type: 'success', text: `Category "${category.name}" was ${editing.id ? 'updated' : 'added'}.` });
      setEditing(null);
    } catch (err) {
      setFormErrors(getFieldErrors(err));
      setFormError(getErrorMessage(err, "Couldn't save the category."));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await deleteCategory(toDelete.id);
      setData((current) => ({ ...current, categories: current.categories.filter((c) => c.id !== toDelete.id) }));
      setMessage({ type: 'success', text: `Category "${toDelete.name}" was deleted.` });
    } catch (err) {
      setMessage({ type: 'error', text: getErrorMessage(err, "Couldn't delete the category.") });
    } finally {
      setDeleting(false);
      setToDelete(null);
    }
  };

  const columns = [
    { key: 'name', header: 'Category', render: (c) => <span className="font-semibold text-slate-900">{c.name}</span> },
    { key: 'description', header: 'Description', render: (c) => <span className="text-slate-600">{c.description || '—'}</span>, mobileHidden: true },
    { key: 'productCount', header: 'Products', render: (c) => formatNumber(c.productCount) },
    {
      key: 'actions',
      header: '',
      render: (c) => (
        <div className="flex justify-end gap-1">
          <Button size="sm" variant="ghost" onClick={() => openForm(c)} aria-label={`Edit ${c.name}`}>
            <Icon name="edit" className="h-4 w-4" /> Edit
          </Button>
          <Button size="sm" variant="ghost" className="text-red-600 hover:bg-red-50" onClick={() => setToDelete(c)} aria-label={`Delete ${c.name}`}>
            <Icon name="trash" className="h-4 w-4" /> Delete
          </Button>
        </div>
      ),
    },
  ];

  return (
    <>
      <PageHeader
        title="Categories"
        description="The categories vendors put their products in."
        action={
          <Button onClick={() => openForm()}>
            <Icon name="plus" className="h-4 w-4" /> Add category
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

      {status === 'loading' && <LoadingState label="Loading categories…" />}
      {status === 'error' && <ErrorState error={error} title="We couldn't load categories" onRetry={reload} />}
      {status === 'success' && categories.length === 0 && (
        <EmptyState icon={<Icon name="tag" />} title="No categories yet" message="Add a category so vendors can list products." action={<Button onClick={() => openForm()}>Add category</Button>} />
      )}

      {status === 'success' && categories.length > 0 && (
        <>
          <div className="mb-4 flex justify-end">
            <SearchInput value={query} onChange={setQuery} placeholder="Search categories" />
          </div>
          <p className="mb-3 text-sm text-slate-500" aria-live="polite">
            Showing {visible.length} of {categories.length} categories
          </p>
          {visible.length === 0 ? (
            <EmptyState title="No categories match" message="Try another word." />
          ) : (
            <DataTable caption="Categories" columns={columns} rows={visible} />
          )}
        </>
      )}

      <Modal
        open={Boolean(editing)}
        title={editing?.id ? 'Edit category' : 'Add a category'}
        onClose={saving ? undefined : () => setEditing(null)}
        footer={
          <>
            <Button variant="secondary" onClick={() => setEditing(null)} disabled={saving}>
              Cancel
            </Button>
            <Button onClick={handleSave} loading={saving}>
              {editing?.id ? 'Save changes' : 'Add category'}
            </Button>
          </>
        }
      >
        <form onSubmit={handleSave} noValidate className="flex flex-col gap-4">
          {formError && <Alert variant="error">{formError}</Alert>}
          <Input
            label="Name"
            value={form.name}
            onChange={(e) => {
              setForm((f) => ({ ...f, name: e.target.value }));
              setFormErrors({});
            }}
            error={formErrors.name}
            required
          />
          <Textarea label="Description" value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} rows={3} />
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(toDelete)}
        title="Delete this category?"
        message={
          toDelete?.productCount
            ? `"${toDelete.name}" still has ${toDelete.productCount} product(s). Move them to another category first.`
            : `"${toDelete?.name}" will be removed. This can't be undone.`
        }
        confirmLabel="Delete category"
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setToDelete(null)}
      />
    </>
  );
};
