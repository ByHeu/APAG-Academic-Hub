import * as React from 'react';
import { cn } from '@/lib/utils';

const Separator = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement> & { orientation?: 'horizontal' | 'vertical' }
>(({ className, orientation = 'horizontal', ...props }, ref) => (
  <div
    ref={ref}
    role="separator"
    aria-orientation={orientation}
    className={cn(
      'shrink-0 bg-slate-200',
      orientation === 'horizontal' ? 'h-px w-full' : 'h-full w-px',
      className
    )}
    {...props}
  />
));
Separator.displayName = 'Separator';

interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  description?: string;
  action?: React.ReactNode;
  className?: string;
}

const EmptyState: React.FC<EmptyStateProps> = ({ icon, title, description, action, className }) => (
  <div
    className={cn(
      'flex flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-slate-300 bg-surface-canvas p-8 text-center',
      className
    )}
  >
    {icon && <div className="text-slate-500">{icon}</div>}
    <p className="text-sm font-bold text-slate-900">{title}</p>
    {description && <p className="max-w-md text-xs text-slate-600 leading-relaxed">{description}</p>}
    {action && <div className="mt-2">{action}</div>}
  </div>
);

export { Separator, EmptyState };
