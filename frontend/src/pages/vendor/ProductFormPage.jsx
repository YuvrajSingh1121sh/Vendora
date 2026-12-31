import { useCallback, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Alert, Button, Card, EmptyState, ErrorState, Input, LoadingState, PageHeader, Select, StatusBadge, Textarea } from '../../components/ui';
import { useAsync } from '../../hooks/useAsync';
import { getErrorMessage, getFieldErrors } from '../../services/api';
import { createProduct, getCategories, getMyProduct, updateProduct } from '../../services/vendorService';

// One form for both adding and editing a product (task 7).
// It is split in two: ProductFormPage loads the data, then ProductForm shows the form
// already filled in. That way the form starts with the right values, with no extra step.
//   /vendor/products/new        -> add (no id in the address)
//   /vendor/products/:id/edit   -> edit (loads the product first)

const EMPTY = { name: '', description: '', price: '', stock: '', categoryId: '', imageUrl: '' };

const validate = (form) => {
  const errors = {};
  if (form.name.trim().length < 3) errors.name = 'Name must be at least 3 characters';
  if (!(Number(form.price) > 0)) errors.price = 'Enter a price above 0';
  if (form.stock === '' || !Number.isInteger(Number(form.stock)) || Number(form.stock) < 0) {
    errors.stock = 'Enter a whole number, 0 or more';
  }
  if (!form.categoryId) errors.categoryId = 'Choose a category';
  if (form.imageUrl && !/^https?:\/\//i.test(form.imageUrl.trim())) {
    errors.imageUrl = 'Image link must start with http:// or https://';
  }
  return errors;
};

export const ProductFormPage = () => {
  const { id } = useParams(); // undefined when adding
  const isEdit = Boolean(id);

  // Load the categories, and the product too when editing. Both requests run at the same time.
  const loadForm = useCallback(
    () => Promise.all([getCategories(), isEdit ? getMyProduct(id) : Promise.resolve(null)]),
    [id, isEdit],
  );
  const { status, data, error, reload } = useAsync(loadForm);

  if (status === 'loading') return <LoadingState label="Loading the form…" />;

  if (status === 'error') {
    // 404: the product doesn't exist, or belongs to another vendor. We never show which.
    if (error.response?.status === 404) {
      return (
        <EmptyState
          title="Product not found"
          message="It may have been deleted, or it isn't one of your products."
          action={<Button to="/vendor/products">Back to products</Button>}
        />
      );
    }
    return <ErrorState error={error} title="We couldn't open this form" onRetry={reload} />;
  }

  const [categoryData, productData] = data;
  // key: a different product (or "new") gets a fresh form with its own values.
  return <ProductForm key={id || 'new'} categories={categoryData.categories} product={productData?.product || null} />;
};

const toFormValues = (product) =>
  product
    ? {
        name: product.name,
        description: product.description || '',
        price: String(product.price),
        stock: String(product.stock),
        categoryId: product.categoryId,
        imageUrl: product.imageUrl || '',
      }
    : EMPTY;

const ProductForm = ({ categories, product }) => {
  const isEdit = Boolean(product);
  const navigate = useNavigate();

  const [form, setForm] = useState(() => toFormValues(product));
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: undefined }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const found = validate(form);
    setErrors(found);
    setFormError('');
    if (Object.keys(found).length > 0) return;

    setSaving(true);
    const payload = { ...form, price: Number(form.price), stock: Number(form.stock) };
    try {
      if (isEdit) await updateProduct(product.id, payload);
      else await createProduct(payload);
      // Back to the table, carrying a message to show there.
      navigate('/vendor/products', {
        state: {
          notice: {
            type: 'success',
            text: isEdit
              ? `"${form.name.trim()}" was updated and sent to the admin for review.`
              : `"${form.name.trim()}" was added and is waiting for admin approval.`,
          },
        },
      });
    } catch (err) {
      setErrors(getFieldErrors(err));
      setFormError(getErrorMessage(err, "Couldn't save the product."));
      setSaving(false);
    }
  };

  const title = isEdit ? 'Edit product' : 'Add a product';

  const previewOk = /^https?:\/\//i.test(form.imageUrl.trim());

  return (
    <>
      <PageHeader
        title={title}
        description={isEdit ? 'Changes are reviewed by an admin before they go live.' : 'New products go live once an admin approves them.'}
        action={<Button to="/vendor/products" variant="secondary">Cancel</Button>}
      />

      {isEdit && (
        <div className="mb-4">
          <Alert variant={product.status === 'rejected' ? 'error' : 'info'}>
            <span className="inline-flex flex-wrap items-center gap-2">
              Current status: <StatusBadge status={product.status} />
              {product.status === 'rejected' && product.rejectionReason && <span>Admin's reason: {product.rejectionReason}</span>}
            </span>
          </Alert>
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="grid gap-6 lg:grid-cols-3">
        <div className="flex flex-col gap-6 lg:col-span-2">
          <Card title="Product details">
            <div className="flex flex-col gap-4">
              {formError && <Alert variant="error">{formError}</Alert>}
              <Input label="Product name" name="name" value={form.name} onChange={handleChange} error={errors.name} required />
              <Textarea label="Description" name="description" value={form.description} onChange={handleChange} error={errors.description} rows={5} hint="What it is, what it's made of, sizes, and so on." />
              <div className="grid gap-4 sm:grid-cols-2">
                <Input label="Price (₹)" name="price" type="number" inputMode="decimal" min="1" step="1" value={form.price} onChange={handleChange} error={errors.price} required />
                <Input label="Stock" name="stock" type="number" inputMode="numeric" min="0" step="1" value={form.stock} onChange={handleChange} error={errors.stock} hint="How many you have to sell." required />
              </div>
              <Select
                label="Category"
                name="categoryId"
                value={form.categoryId}
                onChange={handleChange}
                error={errors.categoryId}
                placeholder="Choose a category"
                options={categories.map((c) => ({ value: c.id, label: c.name }))}
                required
              />
            </div>
          </Card>
        </div>

        <div className="flex flex-col gap-6">
          <Card title="Product image">
            <div className="flex flex-col gap-4">
              <Input label="Image link" name="imageUrl" type="url" placeholder="https://…" value={form.imageUrl} onChange={handleChange} error={errors.imageUrl} hint="Paste a link to a photo of the product." />
              <div className="flex aspect-square items-center justify-center overflow-hidden rounded-lg border border-dashed border-slate-300 bg-slate-50 text-sm text-slate-400">
                {previewOk ? <img src={form.imageUrl.trim()} alt={`Preview of ${form.name || 'product'}`} className="h-full w-full object-cover" /> : 'Image preview'}
              </div>
            </div>
          </Card>

          <div className="flex flex-col gap-2">
            <Button type="submit" size="lg" loading={saving} className="w-full">
              {saving ? 'Saving…' : isEdit ? 'Save changes' : 'Add product'}
            </Button>
            <Link to="/vendor/products" className="text-center text-sm font-medium text-slate-600 hover:text-slate-900">
              Back to products
            </Link>
          </div>
        </div>
      </form>
    </>
  );
};
