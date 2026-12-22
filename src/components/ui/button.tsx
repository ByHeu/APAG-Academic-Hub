import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-sm font-semibold transition-colors transition-transform active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-navy/40 focus-visible:ring-offset-1 disabled:pointer-events-none disabled:opacity-50 cursor-pointer',
  {
    variants: {
      variant: {
        default: 'bg-brand-navy text-white hover:bg-brand-navyHover shadow-xs',
        crimson: 'bg-brand-red text-white hover:bg-brand-redHover shadow-xs',
        secondary: 'bg-brand-navyLight text-brand-navy hover:bg-[#E1E9F8]',
        outline:
          'bg-white border border-slate-300 text-slate-800 hover:border-brand-navy hover:text-brand-navy hover:bg-slate-50',
        ghost: 'text-slate-700 hover:bg-slate-100 hover:text-brand-navy',
        destructive: 'bg-brand-red text-white hover:bg-brand-redHover',
        link: 'text-brand-navy underline-offset-4 hover:underline',
      },
      size: {
        default: 'min-h-[40px] px-4 py-2',
        sm: 'min-h-[34px] px-3 py-1.5 text-xs',
        lg: 'min-h-[44px] px-5 py-2.5 text-sm',
        icon: 'h-9 w-9 p-0',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, type = 'button', ...props }, ref) => {
    return (
      <button
        ref={ref}
        type={type}
        className={cn(buttonVariants({ variant, size }), className)}
        {...props}
      />
    );
  }
);
Button.displayName = 'Button';

export { Button, buttonVariants };
