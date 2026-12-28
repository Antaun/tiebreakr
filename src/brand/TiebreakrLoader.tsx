import { TIEBREAKR_COLORS } from './TiebreakrBrand';

interface TiebreakrLoaderProps {
  size?: number;
  variant?: 'light' | 'dark';
  mode?: 'loop' | 'settle';
  label?: string;
  className?: string;
}

/**
 * Tiebreakr loading animation:
 * The geometric balance beam rocks across the triangular fulcrum,
 * weighing both options before settling decisively onto the heavier Coral winning side.
 */
export function TiebreakrLoader({
  size = 72,
  variant = 'light',
  mode = 'loop',
  label = 'Weighing options',
  className,
}: TiebreakrLoaderProps) {
  const structureColor =
    variant === 'dark' ? TIEBREAKR_COLORS.offWhite : TIEBREAKR_COLORS.ink;
  const beamAnimClass =
    mode === 'settle' ? 'tiebreakr-beam-settle' : 'tiebreakr-beam-loop';
  const dotAnimClass =
    mode === 'settle' ? 'tiebreakr-dot-settle' : 'tiebreakr-dot-loop';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      role="status"
      aria-label={label}
    >
      <style>{`
        @keyframes tiebreakrBeamLoop {
          0%   { transform: rotate(0deg); }
          18%  { transform: rotate(-10deg); }
          38%  { transform: rotate(15deg); }
          54%  { transform: rotate(6.5deg); }
          67%  { transform: rotate(12deg); }
          76%  { transform: rotate(11deg); }
          90%  { transform: rotate(11deg); }
          100% { transform: rotate(0deg); }
        }
        @keyframes tiebreakrBeamSettle {
          0%   { transform: rotate(0deg); }
          20%  { transform: rotate(-11deg); }
          44%  { transform: rotate(15deg); }
          64%  { transform: rotate(7deg); }
          80%  { transform: rotate(12deg); }
          100% { transform: rotate(11deg); }
        }
        @keyframes tiebreakrWinPulseLoop {
          0%, 62%, 100% { transform: scale(1); }
          74%           { transform: scale(1.12); }
          84%           { transform: scale(1); }
        }
        @keyframes tiebreakrWinPulseSettle {
          0%, 72% { transform: scale(1); }
          88%     { transform: scale(1.12); }
          100%    { transform: scale(1); }
        }
        .tiebreakr-beam-loop {
          transform-origin: 32px 33px;
          animation: tiebreakrBeamLoop 2.8s cubic-bezier(0.45, 0.05, 0.55, 0.95) infinite;
        }
        .tiebreakr-beam-settle {
          transform-origin: 32px 33px;
          animation: tiebreakrBeamSettle 1.9s cubic-bezier(0.34, 1.15, 0.64, 1) forwards;
        }
        .tiebreakr-dot-loop {
          transform-origin: 49px 18.25px;
          animation: tiebreakrWinPulseLoop 2.8s ease-out infinite;
        }
        .tiebreakr-dot-settle {
          transform-origin: 49px 18.25px;
          animation: tiebreakrWinPulseSettle 1.9s ease-out forwards;
        }
        @media (prefers-reduced-motion: reduce) {
          .tiebreakr-beam-loop,
          .tiebreakr-beam-settle {
            animation: none;
            transform: rotate(11deg);
          }
          .tiebreakr-dot-loop,
          .tiebreakr-dot-settle {
            animation: none;
          }
        }
      `}</style>

      {/* Solid rounded triangle fulcrum */}
      <path
        d="M32 37.5L43 55C44.1 56.8 42.8 59 40.7 59H23.3C21.2 59 19.9 56.8 21 55L32 37.5Z"
        fill={structureColor}
      />

      {/* Animated beam and weights */}
      <g className={beamAnimClass}>
        <rect x="6" y="29.25" width="52" height="7.5" rx="3.75" fill={structureColor} />
        <circle cx="14.5" cy="20.25" r="6.5" fill={TIEBREAKR_COLORS.violet} />
        <g className={dotAnimClass}>
          <circle cx="49" cy="18.25" r="8.5" fill={TIEBREAKR_COLORS.coral} />
        </g>
      </g>
    </svg>
  );
}
