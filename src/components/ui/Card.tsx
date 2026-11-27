import type { HTMLAttributes } from 'react';

import { cn } from '@/lib/cn';

interface CardProps extends HTMLAttributes<HTMLElement> {
  readonly as?: 'div' | 'section' | 'aside';
  readonly elevated?: boolean;
}

/**
 * Reference: BIKI app cards: white, 1px soft edge, ~22px radius. Prompt 6: the large reference
 * shadow is reserved for nothing; workspace cards use the soft shadow so three cards side by side
 * don't feel heavy (DESIGN_SYSTEM §3).
 */
export function Card({ as: Tag = 'div', elevated = true, className, ...rest }: CardProps) {
  return (
    <Tag
      className={cn(
        'rounded-card border border-border bg-white',
        elevated && 'shadow-soft',
        className,
      )}
      {...rest}
    />
  );
}
