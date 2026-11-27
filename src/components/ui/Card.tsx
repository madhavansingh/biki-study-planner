import type { HTMLAttributes } from 'react';

import { cn } from '@/lib/cn';

interface CardProps extends HTMLAttributes<HTMLElement> {
  readonly as?: 'div' | 'section' | 'aside';
  readonly elevated?: boolean;
}

/** Reference: BIKI app cards — white, 1px soft edge, ~22px radius, large soft shadow. */
export function Card({ as: Tag = 'div', elevated = true, className, ...rest }: CardProps) {
  return (
    <Tag
      className={cn(
        'rounded-card border border-border bg-white',
        elevated && 'shadow-card',
        className,
      )}
      {...rest}
    />
  );
}
