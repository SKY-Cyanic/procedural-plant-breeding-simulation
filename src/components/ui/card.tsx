import * as React from 'react';
import { cn } from '@/lib/cn';

export function Card({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn('nv-card', className)} {...props} />;
}
export function CardDark({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn('nv-card-dark', className)} {...props} />;
}
export function Corner() {
  return <div className="nv-corner-square" aria-hidden />;
}
