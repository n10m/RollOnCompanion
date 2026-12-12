import React from 'react';
import { LucideIcon } from 'lucide-react';

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description: string;
  action?: React.ReactNode;
}

export function EmptyState({ icon: Icon, title, description, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-soft-border-strong bg-ice-blue/60 px-6 py-12 text-center">
      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-ocean shadow-sm">
        <Icon className="h-6 w-6" />
      </div>
      <h3 className="font-display text-xl font-bold text-midnight">{title}</h3>
      <p className="mt-2 max-w-md text-sm leading-relaxed text-slate-muted">{description}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
