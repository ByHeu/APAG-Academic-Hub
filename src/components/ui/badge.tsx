import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const badgeVariants = cva(
  'inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold leading-none whitespace-nowrap tabular-nums transition-colors',
  {
    variants: {
      variant: {
        default: 'bg-brand-navyLight text-brand-navy border-brand-navy/20',
        navy: 'bg-brand-navy text-white border-brand-navy',
        crimson: 'bg-brand-red text-white border-brand-red',
        danger: 'bg-brand-redLight text-brand-red border-red-200',
        success: 'bg-emerald-50 text-emerald-800 border-emerald-200',
        warning: 'bg-amber-50 text-amber-800 border-amber-200',
        secondary: 'bg-slate-100 text-slate-700 border-slate-200',
        outline: 'bg-white text-slate-700 border-slate-300',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}

export { Badge, badgeVariants };
