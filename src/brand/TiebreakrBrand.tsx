export const TIEBREAKR_COLORS = {
  ink: '#1E1B2E',
  violet: '#6C4DF6',
  violetAccessibleText: '#5235D6',
  coral: '#FF6B5E',
  coralAccessibleText: '#B8342A',
  offWhite: '#FAF9F6',
} as const;

export type BrandVariant = 'light' | 'dark' | 'mono-dark' | 'mono-light';

interface SymbolProps {
  variant?: BrandVariant;
  size?: number;
  className?: string;
  decorative?: boolean;
}

/**
 * Tiebreakr Fulcrum Dot symbol (Direction 01).
 * 64x64 geometric viewBox designed to stay crisp down to 16x16.
 * In single-color (mono) mode, the lighter left dot becomes a hollow ring
 * while the winning right dot stays solid, preserving hierarchy in 1-ink contexts.
 */
export function TiebreakrSymbol({
  variant = 'light',
  size = 48,
  className,
  decorative = false,
}: SymbolProps) {
  const isMono = variant === 'mono-dark' || variant === 'mono-light';
  const structureColor =
    variant === 'dark' || variant === 'mono-light'
      ? TIEBREAKR_COLORS.offWhite
      : TIEBREAKR_COLORS.ink;
  const leftColor = isMono ? structureColor : TIEBREAKR_COLORS.violet;
  const rightColor = isMono ? structureColor : TIEBREAKR_COLORS.coral;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden={decorative || undefined}
      role={decorative ? undefined : 'img'}
      aria-label={decorative ? undefined : 'Tiebreakr symbol'}
    >
      {/* Solid rounded triangle fulcrum */}
      <path
        d="M32 37.5L43 55C44.1 56.8 42.8 59 40.7 59H23.3C21.2 59 19.9 56.8 21 55L32 37.5Z"
        fill={structureColor}
      />
      {/* Balance beam tipping 11deg toward the winning side */}
      <g transform="rotate(11 32 33)">
        <rect x="6" y="29.25" width="52" height="7.5" rx="3.75" fill={structureColor} />
        {isMono ? (
          <circle
            cx="14.5"
            cy="20.25"
            r="5"
            stroke={leftColor}
            strokeWidth="3"
          />
        ) : (
          <circle cx="14.5" cy="20.25" r="6.5" fill={leftColor} />
        )}
        <circle cx="49" cy="18.25" r="8.5" fill={rightColor} />
      </g>
    </svg>
  );
}

interface LogoProps {
  variant?: BrandVariant;
  height?: number;
  className?: string;
}

/**
 * Primary horizontal lockup: Fulcrum Dot symbol + Tiebreakr wordmark.
 */
export function TiebreakrLogoHorizontal({
  variant = 'light',
  height = 40,
  className,
}: LogoProps) {
  const isMono = variant === 'mono-dark' || variant === 'mono-light';
  const structureColor =
    variant === 'dark' || variant === 'mono-light'
      ? TIEBREAKR_COLORS.offWhite
      : TIEBREAKR_COLORS.ink;
  const leftColor = isMono ? structureColor : TIEBREAKR_COLORS.violet;
  const rightColor = isMono ? structureColor : TIEBREAKR_COLORS.coral;
  const width = Math.round((height * 236) / 64);

  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 236 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      role="img"
      aria-label="Tiebreakr"
    >
      <path
        d="M32 37.5L43 55C44.1 56.8 42.8 59 40.7 59H23.3C21.2 59 19.9 56.8 21 55L32 37.5Z"
        fill={structureColor}
      />
      <g transform="rotate(11 32 33)">
        <rect x="6" y="29.25" width="52" height="7.5" rx="3.75" fill={structureColor} />
        {isMono ? (
          <circle cx="14.5" cy="20.25" r="5" stroke={leftColor} strokeWidth="3" />
        ) : (
          <circle cx="14.5" cy="20.25" r="6.5" fill={leftColor} />
        )}
        <circle cx="49" cy="18.25" r="8.5" fill={rightColor} />
      </g>
      <text
        x="76"
        y="43.5"
        fill={structureColor}
        fontFamily="'Sora', 'Plus Jakarta Sans', sans-serif"
        fontWeight="700"
        fontSize="33"
        letterSpacing="-1.1"
      >
        Tiebreakr
      </text>
    </svg>
  );
}

/**
 * Stacked lockup: Fulcrum Dot symbol + Tiebreakr wordmark + "Your AI second opinion" tagline.
 */
export function TiebreakrLogoStacked({
  variant = 'light',
  height = 128,
  className,
}: LogoProps) {
  const isMono = variant === 'mono-dark' || variant === 'mono-light';
  const structureColor =
    variant === 'dark' || variant === 'mono-light'
      ? TIEBREAKR_COLORS.offWhite
      : TIEBREAKR_COLORS.ink;
  const leftColor = isMono ? structureColor : TIEBREAKR_COLORS.violet;
  const rightColor = isMono ? structureColor : TIEBREAKR_COLORS.coral;
  const taglineOpacity = variant === 'dark' || variant === 'mono-light' ? 0.78 : 0.72;
  const width = Math.round((height * 220) / 146);

  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 220 146"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      role="img"
      aria-label="Tiebreakr — Your AI second opinion"
    >
      <g transform="translate(78 6)">
        <path
          d="M32 37.5L43 55C44.1 56.8 42.8 59 40.7 59H23.3C21.2 59 19.9 56.8 21 55L32 37.5Z"
          fill={structureColor}
        />
        <g transform="rotate(11 32 33)">
          <rect x="6" y="29.25" width="52" height="7.5" rx="3.75" fill={structureColor} />
          {isMono ? (
            <circle cx="14.5" cy="20.25" r="5" stroke={leftColor} strokeWidth="3" />
          ) : (
            <circle cx="14.5" cy="20.25" r="6.5" fill={leftColor} />
          )}
          <circle cx="49" cy="18.25" r="8.5" fill={rightColor} />
        </g>
      </g>
      <text
        x="110"
        y="108"
        textAnchor="middle"
        fill={structureColor}
        fontFamily="'Sora', 'Plus Jakarta Sans', sans-serif"
        fontWeight="700"
        fontSize="34"
        letterSpacing="-1.1"
      >
        Tiebreakr
      </text>
      <text
        x="110"
        y="132"
        textAnchor="middle"
        fill={structureColor}
        fillOpacity={taglineOpacity}
        fontFamily="'Plus Jakarta Sans', sans-serif"
        fontWeight="600"
        fontSize="13.5"
        letterSpacing="-0.1"
      >
        Your AI second opinion
      </text>
    </svg>
  );
}
