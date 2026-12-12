import React from 'react';

type BadgeTone =
  | 'ocean'
  | 'lime'
  | 'botanical'
  | 'ice'
  | 'amber'
  | 'red'
  | 'neutral';

const toneClasses: Record<BadgeTone, string> = {
  ocean: 'bg-ocean-soft text-ocean border-ocean/20',
  lime: 'bg-fresh-lime text-botanical border-fresh-lime-hover',
  botanical: 'bg-botanical text-white border-botanical-light',
  ice: 'bg-ice-blue text-midnight border-soft-border',
  amber: 'bg-amber-50 text-amber-900 border-amber-200',
  red: 'bg-red-50 text-red-800 border-red-200',
  neutral: 'bg-soft-ivory text-slate-muted border-soft-border',
};

export function Badge({
  children,
  tone = 'ice',
  className = '',
}: {
  children: React.ReactNode;
  tone?: BadgeTone;
  className?: string;
}) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${toneClasses[tone]} ${className}`}
    >
      {children}
    </span>
  );
}
