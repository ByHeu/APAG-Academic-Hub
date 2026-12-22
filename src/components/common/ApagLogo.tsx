import React from 'react';
import { cn } from '@/lib/utils';

interface ApagLogoProps {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const SIZE_CLASSES: Record<'sm' | 'md' | 'lg', string> = {
  sm: 'text-xl',
  md: 'text-2xl',
  lg: 'text-4xl',
};

export const ApagLogo: React.FC<ApagLogoProps> = ({ size = 'md', className }) => {
  return (
    <span
      className={cn(
        'inline-flex items-baseline font-extrabold tracking-tight leading-none select-none',
        SIZE_CLASSES[size],
        className
      )}
      aria-label="APAG"
    >
      <span className="text-brand-red">A</span>
      <span className="text-brand-navy">PAG</span>
    </span>
  );
};
