import { LoaderCircle } from 'lucide-react';

import { cn } from '@/lib/cn';

interface SpinnerProps {
  readonly className?: string;
}

/** Decorative spinner; pair it with visible or live-region text. */
export function Spinner({ className }: SpinnerProps) {
  return (
    <LoaderCircle
      aria-hidden="true"
      className={cn('size-5 animate-spin motion-reduce:animate-none', className)}
    />
  );
}
