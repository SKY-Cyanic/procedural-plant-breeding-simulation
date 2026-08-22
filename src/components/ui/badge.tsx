import * as React from 'react';
import { cn } from '@/lib/cn';

type Variant = 'default' | 'danger' | 'warning' | 'accent';

const variants: Record<Variant, string> = {
  default: 'nv-badge',
  danger: 'nv-badge nv-badge-danger',
  warning: 'nv-badge nv-badge-warning',
  accent: 'nv-badge nv-badge-accent',
};

export function Badge({ variant = 'default', className, ...props }: React.HTMLAttributes<HTMLSpanElement> & { variant?: Variant }) {
  return <span className={cn(variants[variant], className)} {...props} />;
}
