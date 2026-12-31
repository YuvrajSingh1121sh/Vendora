import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Alert, Button, Input } from '../../components/ui';
import { useAuth } from '../../hooks/useAuth';
import { homeFor } from '../../utils/roles';
import { getErrorMessage, getFieldErrors } from '../../services/api';
import { AuthLayout } from './AuthLayout';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Checks every field and returns ALL problems at once, e.g. a bad email and a missing password together.
const validate = ({ email, password }) => {
  const errors = {};
  if (!email.trim()) errors.email = 'Enter your email address';
  else if (!EMAIL_PATTERN.test(email.trim())) errors.email = 'Enter a valid email address, like name@example.com';
  if (!password) errors.password = 'Enter your password';
  return errors;
};

export const LoginPage = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [form, setForm] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // One handler for both fields: name="email" updates form.email, and so on.
  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: undefined }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault(); // stop the browser reloading the page
    const found = validate(form);
    setErrors(found);
    setFormError('');
    if (Object.keys(found).length > 0) return;

    setSubmitting(true);
    try {
      const user = await login({ email: form.email.trim(), password: form.password });
      // Go back to the page they were trying to open, or to their dashboard.
      navigate(location.state?.from || homeFor(user.role), { replace: true });
    } catch (error) {
      const message = getErrorMessage(error, 'Sign in failed. Please try again.');
      // The backend blocks vendors who aren't approved yet: show them their status instead.
      if (error.response?.status === 403 && /awaiting|rejected/i.test(message)) {
        const state = /rejected/i.test(message) ? 'rejected' : 'pending';
        navigate(`/vendor/status?state=${state}`, { state: { email: form.email.trim() } });
        return;
      }
      setErrors(getFieldErrors(error));
      setFormError(message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout
      title="Sign in to Vendora"
      subtitle="For vendors and admins. Use your registered email and password."
      footer={
        <>
          Want to sell on Vendora?{' '}
          <Link to="/vendor/register" className="font-semibold text-brand-600 hover:text-brand-700">
            Register as a vendor
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
        {formError && <Alert variant="error">{formError}</Alert>}
        <Input label="Email address" name="email" type="email" autoComplete="email" value={form.email} onChange={handleChange} error={errors.email} required />
        <Input label="Password" name="password" type="password" autoComplete="current-password" value={form.password} onChange={handleChange} error={errors.password} required />
        <Button type="submit" size="lg" loading={submitting} className="mt-2 w-full">
          {submitting ? 'Signing in…' : 'Sign in'}
        </Button>
      </form>
    </AuthLayout>
  );
};
