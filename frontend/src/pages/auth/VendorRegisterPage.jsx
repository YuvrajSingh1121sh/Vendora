import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Alert, Button, Input } from '../../components/ui';
import { registerVendor } from '../../services/authService';
import { getErrorMessage, getFieldErrors } from '../../services/api';
import { AuthLayout } from './AuthLayout';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// The same rules as the backend's registerSchema (backend/src/validators/authValidator.js),
// so people see problems straight away instead of after a round trip.
const validate = ({ name, email, password, confirmPassword }) => {
  const errors = {};
  if (name.trim().length < 2) errors.name = 'Store name must be at least 2 characters';
  else if (name.trim().length > 60) errors.name = 'Store name cannot be longer than 60 characters';
  if (!EMAIL_PATTERN.test(email.trim())) errors.email = 'Enter a valid email address';
  if (password.length < 8) errors.password = 'Password must be at least 8 characters';
  else if (password.length > 72) errors.password = 'Password cannot be longer than 72 characters';
  if (confirmPassword !== password) errors.confirmPassword = "Passwords don't match";
  return errors;
};

export const VendorRegisterPage = () => {
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', confirmPassword: '' });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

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

    setSubmitting(true);
    try {
      // confirmPassword is only for the screen: the API takes name, email and password.
      await registerVendor({ name: form.name.trim(), email: form.email.trim(), password: form.password });
      // No token comes back: the account must be approved first. Show the status page.
      navigate('/vendor/status?state=pending', { replace: true, state: { email: form.email.trim(), justRegistered: true } });
    } catch (error) {
      setErrors(getFieldErrors(error));
      setFormError(getErrorMessage(error, 'Registration failed. Please try again.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout
      title="Become a Vendora seller"
      subtitle="Create your vendor account. An admin reviews every new seller before they can sign in."
      footer={
        <>
          Already registered?{' '}
          <Link to="/login" className="font-semibold text-brand-600 hover:text-brand-700">
            Sign in
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
        {formError && <Alert variant="error">{formError}</Alert>}
        <Input label="Store or business name" name="name" autoComplete="organization" value={form.name} onChange={handleChange} error={errors.name} hint="Customers will see this name on your products." required />
        <Input label="Email address" name="email" type="email" autoComplete="email" value={form.email} onChange={handleChange} error={errors.email} required />
        <Input label="Password" name="password" type="password" autoComplete="new-password" value={form.password} onChange={handleChange} error={errors.password} hint="At least 8 characters." required />
        <Input label="Confirm password" name="confirmPassword" type="password" autoComplete="new-password" value={form.confirmPassword} onChange={handleChange} error={errors.confirmPassword} required />
        <Button type="submit" size="lg" loading={submitting} className="mt-2 w-full">
          {submitting ? 'Submitting…' : 'Submit application'}
        </Button>
      </form>
    </AuthLayout>
  );
};
