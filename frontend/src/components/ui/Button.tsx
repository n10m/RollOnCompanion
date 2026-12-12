import React from 'react';
import { Loader2 } from 'lucide-react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'lime' | 'botanical' | 'secondary' | 'outline' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
}

const variantClasses: Record<NonNullable<ButtonProps['variant']>, string> = {
  // Ocean Blue primary interactive button
  primary:
    'bg-ocean text-white hover:bg-ocean-hover shadow-sm focus-visible:ring-ocean/40',
  // Fresh Lime highlight action button (for dark botanical surfaces)
  lime:
    'bg-fresh-lime text-botanical font-semibold hover:bg-fresh-lime-hover shadow-sm focus-visible:ring-fresh-lime/60',
  // Deep Botanical Green button
  botanical:
    'bg-botanical text-white hover:bg-botanical-light shadow-sm focus-visible:ring-botanical/40',
  // Ice Blue secondary action
  secondary:
    'bg-ice-blue text-ocean hover:bg-ice-blue-deep focus-visible:ring-ocean/30',
  outline:
    'border border-soft-border bg-white text-midnight hover:border-ocean hover:text-ocean focus-visible:ring-ocean/25',
  ghost:
    'text-slate-muted hover:bg-ice-blue hover:text-midnight focus-visible:ring-ocean/20',
  danger:
    'bg-red-700 text-white hover:bg-red-800 shadow-sm focus-visible:ring-red-400',
};

const sizeClasses: Record<NonNullable<ButtonProps['size']>, string> = {
  sm: 'px-4 py-2 text-xs rounded-xl',
  md: 'px-5 py-2.5 text-sm rounded-xl',
  lg: 'px-7 py-3.5 text-sm rounded-xl',
};

export function Button({
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled,
  className = '',
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      disabled={disabled || loading}
      className={`inline-flex items-center justify-center gap-2 font-semibold transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 disabled:cursor-not-allowed disabled:opacity-60 ${variantClasses[variant]} ${sizeClasses[size]} ${className}`}
      {...props}
    >
      {loading && <Loader2 className="h-4 w-4 animate-spin" />}
      {children}
    </button>
  );
}
