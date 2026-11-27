import { CloudOff, TriangleAlert } from 'lucide-react';

import { cn } from '@/lib/cn';

import type { RetryAvailability } from '../services/retryPolicy';
import type { ErrorCopy } from '../utils/apiErrorCopy';
import { RecoveryActions } from './RecoveryActions';

interface PlanRecoveryPanelProps {
  readonly copy: ErrorCopy;
  readonly availability: RetryAvailability;
  readonly tone: 'danger' | 'warning';
  readonly onRetry: () => void;
  readonly onStartFresh?: (() => void) | undefined;
}

/**
 * One failure, one panel (SM-10/11/12): what happened, whether existing work is safe, and the
 * recovery controls. Restrained: a tinted strip with a coloured edge, not a full alarm box.
 */
export function PlanRecoveryPanel({
  copy,
  availability,
  tone,
  onRetry,
  onStartFresh,
}: PlanRecoveryPanelProps) {
  const Icon = tone === 'warning' ? CloudOff : TriangleAlert;
  return (
    <>
      <div
        role="alert"
        className={cn(
          'flex gap-3 rounded-xl border-l-4 px-4 py-4 sm:px-5',
          tone === 'danger' ? 'border-danger bg-danger-soft' : 'border-yellow bg-warning-soft',
        )}
      >
        <Icon
          aria-hidden="true"
          className={cn(
            'mt-0.5 size-5 shrink-0',
            tone === 'danger' ? 'text-danger' : 'text-warning-ink',
          )}
        />
        <div className="flex min-w-0 flex-1 flex-col gap-3">
          <div>
            <p className="text-base font-bold text-ink">{copy.title}</p>
            <p className="mt-1 text-sm text-ink">{copy.message}</p>
            <p className="mt-1 text-sm text-muted">{copy.safety}</p>
          </div>
          <RecoveryActions
            availability={availability}
            onRetry={onRetry}
            onStartFresh={onStartFresh}
            notRetryableHint="Retrying straight away won’t help. You can press Generate plan later, or adjust your settings."
            suppressLiveRegion
          />
        </div>
      </div>
      <p aria-live="polite" className="sr-only">
        {availability.status === 'waiting'
          ? 'Retry will be available after a short wait.'
          : availability.status === 'available'
            ? 'Retry is available.'
            : ''}
      </p>
    </>
  );
}
