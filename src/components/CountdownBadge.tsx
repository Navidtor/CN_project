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
    ? 'bg-slate-200 text-slate-600 border-slate-300'
    : parts.isUrgent
      ? 'bg-orange-500/15 text-orange-700 border-orange-300'
      : 'bg-slate-900/90 text-amber-300 border-slate-700';

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border font-semibold tabular-nums ${
        compact ? 'px-2.5 py-0.5 text-[11px]' : 'px-3 py-1 text-xs'
      } ${colorClasses}`}
      dir="rtl"
    >
      <Clock className={compact ? 'w-3 h-3 shrink-0' : 'w-3.5 h-3.5 shrink-0'} />
      <span>{parts.label}</span>
    </span>
  );
};
