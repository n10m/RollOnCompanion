import React from 'react';

interface CardProps {
  children: React.ReactNode;
  className?: string;
  hoverable?: boolean;
  variant?: 'default' | 'ice' | 'ivory' | 'botanical';
}

export function Card({
  children,
  className = '',
  hoverable = false,
  variant = 'default',
}: CardProps) {
  const surfaceClasses =
    variant === 'botanical'
      ? 'border-botanical-light bg-botanical text-white'
      : variant === 'ice'
        ? 'border-soft-border bg-ice-blue text-midnight'
        : variant === 'ivory'
          ? 'border-soft-border bg-soft-ivory text-midnight'
          : 'border-soft-border bg-white text-midnight';

  return (
    <div
      className={`rounded-2xl border p-6 shadow-card ${surfaceClasses} ${
        hoverable
          ? 'transition-all duration-200 hover:-translate-y-0.5 hover:border-ocean/40 hover:shadow-elevated'
          : ''
      } ${className}`}
    >
      {children}
    </div>
  );
}
