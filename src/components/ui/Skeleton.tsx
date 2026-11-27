import { cn } from '@/lib/cn';

interface SkeletonProps {
  readonly className?: string;
}

/** Placeholder block for loading layouts. Hidden from assistive technology. */
export function Skeleton({ className }: SkeletonProps) {
  return (
    <div
      aria-hidden="true"
      className={cn('animate-pulse rounded-xl bg-track motion-reduce:animate-none', className)}
    />
  );
}
