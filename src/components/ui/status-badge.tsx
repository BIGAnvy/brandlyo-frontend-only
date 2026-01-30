'use client';

import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import type { TaskStatus, PackStatus, MemoryStatus, CampaignStatus } from '@/lib/types';
import {
  CheckCircle2,
  Clock,
  AlertCircle,
  XCircle,
  Send,
  Loader2,
  FileEdit,
  HelpCircle,
} from 'lucide-react';

type Status = TaskStatus | PackStatus | MemoryStatus | CampaignStatus;

const statusConfig: Record<
  Status,
  { label: string; className: string; icon: React.ElementType }
> = {
  ready: {
    label: 'Ready',
    className: 'status-ready',
    icon: CheckCircle2,
  },
  draft: {
    label: 'Draft',
    className: 'status-draft',
    icon: FileEdit,
  },
  needs_approval: {
    label: 'Needs Approval',
    className: 'status-needs-approval',
    icon: Clock,
  },
  needs_info: {
    label: 'Needs Info',
    className: 'status-needs-approval',
    icon: HelpCircle,
  },
  error: {
    label: 'Error',
    className: 'status-error',
    icon: XCircle,
  },
  published: {
    label: 'Published',
    className: 'status-published',
    icon: Send,
  },
  scheduled: {
    label: 'Scheduled',
    className: 'status-processing',
    icon: Clock,
  },
  generating: {
    label: 'Generating',
    className: 'status-processing',
    icon: Loader2,
  },
  approved: {
    label: 'Approved',
    className: 'status-ready',
    icon: CheckCircle2,
  },
  exported: {
    label: 'Exported',
    className: 'status-published',
    icon: Send,
  },
  processing: {
    label: 'Processing',
    className: 'status-processing',
    icon: Loader2,
  },
  needs_update: {
    label: 'Needs Update',
    className: 'status-needs-approval',
    icon: AlertCircle,
  },
  active: {
    label: 'Active',
    className: 'status-ready',
    icon: CheckCircle2,
  },
  paused: {
    label: 'Paused',
    className: 'status-needs-approval',
    icon: Clock,
  },
  completed: {
    label: 'Completed',
    className: 'status-published',
    icon: CheckCircle2,
  },
};

interface StatusBadgeProps {
  status: Status;
  showIcon?: boolean;
  size?: 'sm' | 'default';
  className?: string;
}

export function StatusBadge({
  status,
  showIcon = true,
  size = 'default',
  className,
}: StatusBadgeProps) {
  const config = statusConfig[status] || {
    label: status,
    className: 'status-draft',
    icon: HelpCircle,
  };
  const Icon = config.icon;
  const isAnimated = status === 'generating' || status === 'processing';

  return (
    <Badge
      variant="secondary"
      className={cn(
        'font-normal gap-1.5',
        config.className,
        size === 'sm' && 'text-[10px] px-1.5 py-0',
        className
      )}
    >
      {showIcon && (
        <Icon
          className={cn(
            size === 'sm' ? 'h-2.5 w-2.5' : 'h-3 w-3',
            isAnimated && 'animate-spin'
          )}
        />
      )}
      {config.label}
    </Badge>
  );
}
