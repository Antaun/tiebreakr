import { TIEBREAKR_COLORS } from './TiebreakrBrand';

interface TiebreakrEmptyStateProps {
  variant?: 'light' | 'dark';
  width?: number;
  className?: string;
}

/**
 * Empty-state illustration for "No decisions yet".
 * Shows the Tiebreakr beam resting completely level (unbroken tie) with
 * two gentle dashed placeholder slots waiting for options to be weighed.
 */
export function TiebreakrEmptyState({
  variant = 'light',
  width = 240,
  className,
}: TiebreakrEmptyStateProps) {
  const isDark = variant === 'dark';
  const stageFill = isDark ? '#27233B' : '#F1EFE9';
  const structure = isDark ? TIEBREAKR_COLORS.offWhite : TIEBREAKR_COLORS.ink;
  const mutedLine = isDark ? 'rgba(250, 249, 246, 0.22)' : 'rgba(30, 27, 46, 0.16)';
  const subtlePill = isDark ? 'rgba(250, 249, 246, 0.08)' : 'rgba(30, 27, 46, 0.06)';
  const height = Math.round((width * 176) / 260);

  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 260 176"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      role="img"
      aria-label="Level balance beam waiting for a first decision"
    >
      {/* Soft geometric backdrop halo */}
      <ellipse cx="130" cy="146" rx="92" ry="12" fill={stageFill} />

      {/* Subtle architectural balance guide ticks */}
      <line
        x1="130"
        y1="24"
        x2="130"
        y2="82"
        stroke={mutedLine}
        strokeWidth="1.5"
        strokeDasharray="3 4"
        strokeLinecap="round"
      />
      <circle cx="130" cy="22" r="3" fill={mutedLine} />

      {/* Floating decorative option cards (waiting slots) */}
      <rect x="26" y="42" width="54" height="22" rx="11" fill={subtlePill} />
      <rect x="180" y="42" width="54" height="22" rx="11" fill={subtlePill} />

      {/* Left placeholder weight (Violet dashed circle with clean plus cue) */}
      <circle
        cx="72"
        cy="74"
        r="17"
        fill={TIEBREAKR_COLORS.violet}
        fillOpacity={isDark ? 0.16 : 0.1}
        stroke={TIEBREAKR_COLORS.violet}
        strokeWidth="2.2"
        strokeDasharray="5 4"
      />
      <path
        d="M72 68.5V79.5M66.5 74H77.5"
        stroke={TIEBREAKR_COLORS.violet}
        strokeWidth="2.2"
        strokeLinecap="round"
      />

      {/* Right placeholder weight (Coral dashed rounded square with clean plus cue) */}
      <rect
        x="171"
        y="57"
        width="34"
        height="34"
        rx="12"
        fill={TIEBREAKR_COLORS.coral}
        fillOpacity={isDark ? 0.18 : 0.12}
        stroke={TIEBREAKR_COLORS.coral}
        strokeWidth="2.2"
        strokeDasharray="5 4"
      />
      <path
        d="M188 68.5V79.5M182.5 74H193.5"
        stroke={TIEBREAKR_COLORS.coral}
        strokeWidth="2.2"
        strokeLinecap="round"
      />

      {/* Resting level beam (0deg — tie not yet broken) */}
      <rect x="52" y="100" width="156" height="12" rx="6" fill={structure} />
      {/* Center pivot indicator dot */}
      <circle
        cx="130"
        cy="106"
        r="2.5"
        fill={isDark ? TIEBREAKR_COLORS.ink : TIEBREAKR_COLORS.offWhite}
      />

      {/* Solid rounded triangle fulcrum */}
      <path
        d="M130 115L148 143.5C149.4 145.7 147.8 148.5 145.2 148.5H114.8C112.2 148.5 110.6 145.7 112 143.5L130 115Z"
        fill={structure}
      />

      {/* Ground baseline */}
      <line
        x1="88"
        y1="148.5"
        x2="172"
        y2="148.5"
        stroke={structure}
        strokeWidth="3"
        strokeLinecap="round"
      />
    </svg>
  );
}
