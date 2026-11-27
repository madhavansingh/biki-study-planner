import type { ReactNode } from 'react';

import { cn } from '@/lib/cn';

interface IconTileProps {
  readonly children: ReactNode;
  readonly className?: string;
  readonly size?: 'md' | 'lg';
}

/** Rounded square behind an icon. Reference: BIKI `.control-icon` (sky tile, blue glyph). */
export function IconTile({ children, className, size = 'md' }: IconTileProps) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        'inline-flex shrink-0 items-center justify-center rounded-xl',
        size === 'md' ? 'size-10' : 'size-12',
        className ?? 'bg-sky text-blue',
      )}
    >
      {children}
    </span>
  );
}
