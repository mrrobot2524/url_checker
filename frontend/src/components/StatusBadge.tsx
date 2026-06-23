import type { JobStatus, UrlStatus } from '@/types';

type StatusType = JobStatus | UrlStatus;

interface StatusBadgeProps {
  status: StatusType;
  label?: string;
  small?: boolean;
}

const statusConfig: Record<StatusType, { bg: string; text: string; label: string }> = {
  pending: { bg: 'bg-navy-700', text: 'text-gray-300', label: 'PENDING' },
  in_progress: { bg: 'bg-cyan-accent/20', text: 'text-cyan-accent', label: 'IN PROGRESS' },
  completed: { bg: 'bg-success/20', text: 'text-success', label: 'COMPLETED' },
  success: { bg: 'bg-success/20', text: 'text-success', label: 'SUCCESS' },
  cancelled: { bg: 'bg-navy-700', text: 'text-gray-400', label: 'CANCELLED' },
  failed: { bg: 'bg-danger/20', text: 'text-danger', label: 'FAILED' },
  error: { bg: 'bg-danger/20', text: 'text-danger', label: 'ERROR' },
};

export default function StatusBadge({ status, label, small }: StatusBadgeProps) {
  const config = statusConfig[status];
  const displayLabel = label ?? config.label;

  return (
    <span
      className={`inline-flex items-center gap-1.5 ${small ? 'px-2 py-0.5 text-[10px]' : 'px-2.5 py-1 text-xs'} font-semibold rounded-full ${config.bg} ${config.text} ${status === 'in_progress' ? 'animate-pulse-cyan' : ''}`}
    >
      {status === 'in_progress' && (
        <span className="w-1.5 h-1.5 rounded-full bg-cyan-accent" />
      )}
      {displayLabel}
    </span>
  );
}