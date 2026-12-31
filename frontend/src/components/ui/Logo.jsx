import { Link } from 'react-router-dom';

// The Vendora logo. When the team picks a final logo, only this file changes.
export const Logo = ({ to = '/', light = false }) => (
  <Link to={to} className="inline-flex items-center gap-2 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500" aria-label="Vendora home">
    <svg width="32" height="32" viewBox="0 0 120 120" aria-hidden="true">
      <rect width="120" height="120" rx="28" fill={light ? '#FFFFFF' : '#4F46E5'} />
      <path d="M34 40 L60 84 L86 40" fill="none" stroke={light ? '#4F46E5' : '#FFFFFF'} strokeWidth="14" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
    <span className={`text-xl font-extrabold tracking-tight ${light ? 'text-white' : 'text-brand-900'}`}>
      Vend<span className={light ? 'text-brand-200' : 'text-brand-600'}>ora</span>
    </span>
  </Link>
);
