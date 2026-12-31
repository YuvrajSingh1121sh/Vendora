import { useLocation, useSearchParams } from 'react-router-dom';
import { Button, Icon } from '../../components/ui';
import { AuthLayout } from './AuthLayout';

// Shows a vendor where their application stands: pending, approved or rejected (task 4).
// The status comes from the address, e.g. /vendor/status?state=pending, which the
// registration and sign-in pages set from the backend's answer.
const CONTENT = {
  pending: {
    tone: 'bg-amber-50 text-amber-600',
    icon: 'clock',
    title: 'Your application is being reviewed',
    text: "An admin is checking your details. You'll be able to sign in and add products as soon as you're approved.",
  },
  approved: {
    tone: 'bg-emerald-50 text-emerald-600',
    icon: 'check',
    title: "You're approved!",
    text: 'Your vendor account is active. Sign in to set up your products.',
  },
  rejected: {
    tone: 'bg-red-50 text-red-600',
    icon: 'x',
    title: 'Your application was not approved',
    text: "Unfortunately your vendor application wasn't approved. If you think this is a mistake, contact Vendora support.",
  },
};

const STEPS = ['Application submitted', 'Admin review', 'Start selling'];

export const VendorStatusPage = () => {
  const [params] = useSearchParams();
  const location = useLocation();
  const state = CONTENT[params.get('state')] ? params.get('state') : 'pending';
  const content = CONTENT[state];
  const email = location.state?.email;
  const justRegistered = location.state?.justRegistered;

  // Which step is finished: pending = 1, approved = 3, rejected stops at review.
  const doneSteps = state === 'approved' ? 3 : 1;

  return (
    <AuthLayout title="Vendor application status">
      <div className="flex flex-col items-center text-center">
        <span className={`flex h-14 w-14 items-center justify-center rounded-full ${content.tone}`}>
          <Icon name={content.icon} className="h-7 w-7" />
        </span>
        {justRegistered && <p className="mt-4 text-sm font-semibold text-emerald-700">Thanks, your application has been submitted.</p>}
        <h2 className="mt-3 text-lg font-semibold text-slate-900">{content.title}</h2>
        <p className="mt-2 text-sm text-slate-600">{content.text}</p>
        {email && <p className="mt-2 text-xs text-slate-500">Account: {email}</p>}
      </div>

      <ol className="mt-6 space-y-3" aria-label="Application progress">
        {STEPS.map((step, index) => {
          const isDone = index < doneSteps;
          const isStopped = state === 'rejected' && index === 1;
          const isCurrent = state === 'pending' && index === 1;
          return (
            <li key={step} className="flex items-center gap-3 text-sm">
              <span
                className={`flex h-7 w-7 flex-none items-center justify-center rounded-full text-xs font-bold ${
                  isStopped ? 'bg-red-100 text-red-700' : isDone ? 'bg-emerald-100 text-emerald-700' : isCurrent ? 'bg-amber-100 text-amber-800' : 'bg-slate-100 text-slate-500'
                }`}
              >
                {isStopped ? '✕' : isDone ? '✓' : index + 1}
              </span>
              <span className={isDone || isCurrent || isStopped ? 'font-medium text-slate-900' : 'text-slate-500'}>
                {step}
                {isCurrent && ' (in progress)'}
                {isStopped && ' (not approved)'}
              </span>
            </li>
          );
        })}
      </ol>

      <div className="mt-6 flex flex-col gap-2">
        <Button to="/login" variant={state === 'approved' ? 'primary' : 'secondary'} className="w-full">
          {state === 'approved' ? 'Sign in' : 'Back to sign in'}
        </Button>
      </div>
    </AuthLayout>
  );
};
