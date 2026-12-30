import { useEffect, useState } from 'react';
import { getMemberInitials, MONTH_SHORT_NAMES } from '../utils/calendar';

interface GoalImageFrameProps {
  src: string;
  alt: string;
  memberName: string;
  goalTitle: string;
  birthMonth: number;
  birthDay: number;
  className?: string;
  compact?: boolean;
}

const FALLBACK_PALETTES = [
  { bg: 'from-[#004165] to-[#002B44]', accent: '#F2DF74', line: 'rgba(242,223,116,0.28)' },
  { bg: 'from-[#772432] to-[#511722]', accent: '#F2DF74', line: 'rgba(242,223,116,0.26)' },
  { bg: 'from-[#1E3B4D] to-[#004165]', accent: '#E8E3D9', line: 'rgba(232,227,217,0.24)' },
  { bg: 'from-[#3A2830] to-[#772432]', accent: '#F9F9F7', line: 'rgba(249,249,247,0.24)' },
] as const;

export function GoalImageFrame({
  src,
  alt,
  memberName,
  goalTitle,
  birthMonth,
  birthDay,
  className = '',
  compact = false,
}: GoalImageFrameProps) {
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    setHasError(false);
  }, [src]);

  const showFallback = !src.trim() || hasError;

  if (!showFallback) {
    return (
      <div className={`relative overflow-hidden bg-[#ECECE7] ${className}`}>
        <img
          src={src}
          alt={alt}
          referrerPolicy="no-referrer"
          onError={() => setHasError(true)}
          className="h-full w-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.03]"
        />
      </div>
    );
  }

  const palette = FALLBACK_PALETTES[(birthMonth + birthDay) % FALLBACK_PALETTES.length];
  const initials = getMemberInitials(memberName);
  const shortDate = `${MONTH_SHORT_NAMES[birthMonth - 1] ?? ''} ${birthDay}`;

  if (compact) {
    return (
      <div
        className={`relative flex items-center justify-center overflow-hidden bg-gradient-to-br ${palette.bg} text-[#F9F9F7] ${className}`}
        aria-label={alt}
      >
        <span className="font-serif text-base font-medium tracking-wide">{initials}</span>
      </div>
    );
  }

  return (
    <div
      className={`relative flex flex-col justify-between overflow-hidden bg-gradient-to-br ${palette.bg} p-6 text-[#F9F9F7] ${className}`}
      aria-label={alt}
    >
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full"
        viewBox="0 0 400 300"
        preserveAspectRatio="none"
      >
        <circle cx="340" cy="60" r="110" fill="none" stroke={palette.line} strokeWidth="1" />
        <circle cx="340" cy="60" r="76" fill="none" stroke={palette.line} strokeWidth="1" />
        <line x1="24" y1="248" x2="376" y2="248" stroke={palette.line} strokeWidth="1" />
      </svg>

      <div className="relative z-10 flex items-baseline justify-between gap-4">
        <span className="text-xs font-medium tracking-wide text-[#F9F9F7]/80 tabular-nums">
          {shortDate} · 2027
        </span>
        <span className="font-serif text-sm italic" style={{ color: palette.accent }}>
          {initials}
        </span>
      </div>

      <div className="relative z-10 my-auto py-4">
        <p className="font-serif text-2xl leading-snug font-medium text-[#F9F9F7] sm:text-[1.7rem]">
          {goalTitle.trim() ? goalTitle : memberName}
        </p>
      </div>

      <div className="relative z-10 pt-2">
        <span className="text-xs text-[#F9F9F7]/75">
          {goalTitle.trim() ? memberName : 'SpeakUp Scaler Toastmasters'}
        </span>
      </div>
    </div>
  );
}
