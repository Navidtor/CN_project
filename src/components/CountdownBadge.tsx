import React, { useEffect, useState } from 'react';
import { Clock } from 'lucide-react';
import { getCountdownParts } from '../utils/format';

interface CountdownBadgeProps {
  deadlineIso: string;
  compact?: boolean;
}

export const CountdownBadge: React.FC<CountdownBadgeProps> = ({
  deadlineIso,
  compact = false,
}) => {
  const [nowMs, setNowMs] = useState(() => Date.now());

  useEffect(() => {
    const id = window.setInterval(() => {
      setNowMs(Date.now());
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  const parts = getCountdownParts(deadlineIso, nowMs);

  const colorClasses = parts.isExpired
    ? 'bg-z0 text-ink-secondary border-[var(--border-z2)]'
    : parts.isUrgent
      ? 'bg-[var(--urgent-bg)] text-[var(--urgent-ink)] border border-white/15 shadow-sm'
      : 'bg-z2 text-ink border-[var(--border-z2)] shadow-xs';

  const daysPrefixMatch = !parts.isExpired && parts.days > 0
    ? parts.label.match(/^(.+ روز و )(.+)$/)
    : null;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border font-semibold ${
        compact ? 'px-2.5 py-0.5 text-[11px]' : 'px-3 py-1 text-xs'
      } ${colorClasses}`}
      dir="rtl"
    >
      <Clock className={compact ? 'w-3 h-3 shrink-0' : 'w-3.5 h-3.5 shrink-0'} />
      {parts.isExpired ? (
        <span>{parts.label}</span>
      ) : daysPrefixMatch ? (
        <span className="inline-flex items-center gap-1 whitespace-nowrap">
          <span>{daysPrefixMatch[1].trim()}</span>
          <bdi dir="ltr" className="num-stable">
            {daysPrefixMatch[2]}
          </bdi>
        </span>
      ) : (
        <bdi dir="ltr" className="num-stable whitespace-nowrap">
          {parts.label}
        </bdi>
      )}
    </span>
  );
};
