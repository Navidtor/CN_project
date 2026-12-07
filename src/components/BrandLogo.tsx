import React from 'react';

interface BrandLogoProps {
  size?: 'sm' | 'md' | 'lg';
  showText?: boolean;
  lightText?: boolean;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({
  size = 'md',
  showText = true,
  lightText = true,
}) => {
  const dims =
    size === 'sm' ? 'w-8 h-8' : size === 'lg' ? 'w-12 h-12' : 'w-10 h-10';

  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <svg
        viewBox="0 0 64 64"
        fill="none"
        className={`${dims} shrink-0 drop-shadow-sm`}
        aria-hidden="true"
      >
        <rect width="64" height="64" rx="16" fill="#0f172a" />
        <path
          d="M32 10L50 18V31C50 43.2 42.3 53.1 32 56C21.7 53.1 14 43.2 14 31V18L32 10Z"
          fill="#1e293b"
          stroke="#f59e0b"
          strokeWidth="3"
        />
        <path
          d="M21 33C23.8 27.8 27.6 25.5 32 25.5C36.4 25.5 40.2 27.8 43 33C40.2 38.2 36.4 40.5 32 40.5C27.6 40.5 23.8 38.2 21 33Z"
          stroke="#f8fafc"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
        <circle cx="32" cy="33" r="4.5" fill="#f59e0b" />
      </svg>
      {showText && (
        <div className="flex flex-col leading-tight">
          <span
            className={`font-extrabold tracking-tight ${
              size === 'sm' ? 'text-sm' : size === 'lg' ? 'text-xl' : 'text-base'
            } ${lightText ? 'text-white' : 'text-slate-900'}`}
          >
            دیدبان مزایده
          </span>
          <span
            className={`text-[10px] font-medium ${
              lightText ? 'text-amber-400' : 'text-slate-500'
            }`}
          >
            مستندسازی هوشمند خودرو
          </span>
        </div>
      )}
    </div>
  );
};
