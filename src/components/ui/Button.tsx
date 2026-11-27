import type { ButtonHTMLAttributes, ReactNode } from 'react';

import { cn } from '@/lib/cn';

type ButtonVariant = 'primary' | 'secondary' | 'ghost';
type ButtonSize = 'md' | 'sm';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  readonly variant?: ButtonVariant;
  readonly size?: ButtonSize;
  readonly icon?: ReactNode;
  readonly fullWidth?: boolean;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    'bg-blue text-white border border-blue hover:bg-blue-strong hover:border-blue-strong disabled:hover:bg-blue disabled:hover:border-blue',
  secondary:
    'bg-white text-ink border border-control-border hover:bg-off-white hover:border-ink/40 disabled:hover:bg-white disabled:hover:border-control-border',
  ghost: 'bg-transparent text-blue border border-transparent hover:bg-sky',
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  md: 'min-h-11 px-5 py-2 text-[15px]',
  sm: 'min-h-11 px-3.5 py-1.5 text-sm sm:min-h-9',
};

/** Reference: BIKI `.btn` — 7–8px radius, weight 750, blue for product actions. */
export function Button({
  variant = 'primary',
  size = 'md',
  icon,
  fullWidth = false,
  type = 'button',
  className,
  children,
  ...rest
}: ButtonProps) {
  return (
    <button
      type={type}
      className={cn(
        'inline-flex shrink-0 items-center justify-center gap-2 rounded-lg text-center font-bold sm:whitespace-nowrap',
        'transition-[background-color,border-color,color,transform] duration-150 ease-out active:translate-y-px disabled:active:translate-y-0',
        'disabled:cursor-not-allowed disabled:opacity-50',
        VARIANT_CLASSES[variant],
        SIZE_CLASSES[size],
        fullWidth && 'w-full',
        className,
      )}
      {...rest}
    >
      {icon}
      {children}
    </button>
  );
}
