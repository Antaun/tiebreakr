import type { SVGProps } from 'react';

export interface TiebreakrIconProps extends SVGProps<SVGSVGElement> {
  size?: number;
}

const baseProps = (size: number, props: SVGProps<SVGSVGElement>) => ({
  width: size,
  height: size,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.85,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  xmlns: 'http://www.w3.org/2000/svg',
  ...props,
});

/**
 * 1. Pros — Circular badge with a crisp plus (+).
 * Distinct shape + symbol from Cons so meaning never relies on colour alone.
 */
export function IconPros({ size = 24, ...props }: TiebreakrIconProps) {
  return (
    <svg {...baseProps(size, props)}>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 8.25V15.75" />
      <path d="M8.25 12H15.75" />
    </svg>
  );
}

/**
 * 2. Cons — Rounded-square badge with a crisp minus (−).
 * Paired with IconPros (circle + plus) so users distinguish Pros vs Cons by shape & sign, not colour alone.
 */
export function IconCons({ size = 24, ...props }: TiebreakrIconProps) {
  return (
    <svg {...baseProps(size, props)}>
      <rect x="3.5" y="3.5" width="17" height="17" rx="4.5" />
      <path d="M8.25 12H15.75" />
    </svg>
  );
}

/**
 * 3. Comparison Table — Structured grid with header and highlighted winning column dot.
 */
export function IconComparisonTable({ size = 24, ...props }: TiebreakrIconProps) {
  return (
    <svg {...baseProps(size, props)}>
      <rect x="3" y="4" width="18" height="16" rx="3" />
      <path d="M3 9.5H21" />
      <path d="M10.5 9.5V20" />
      <path d="M15.75 9.5V20" />
      <path d="M6.25 14.75H7.75" />
    </svg>
  );
}

/**
 * 4. Strengths — Rounded shield with an upward-pointing chevron (internal advantage).
 */
export function IconStrengths({ size = 24, ...props }: TiebreakrIconProps) {
  return (
    <svg {...baseProps(size, props)}>
      <path d="M12 3.25L19 6.25V11.5C19 15.95 16.05 19.35 12 20.75C7.95 19.35 5 15.95 5 11.5V6.25L12 3.25Z" />
      <path d="M9.25 12.75L12 10L14.75 12.75" />
    </svg>
  );
}

/**
 * 5. Weaknesses — Recessed open-top shield / downward chevron (internal gap).
 */
export function IconWeaknesses({ size = 24, ...props }: TiebreakrIconProps) {
  return (
    <svg {...baseProps(size, props)}>
      <circle cx="12" cy="12" r="8.75" strokeDasharray="3.5 3" />
      <path d="M9.25 10.75L12 13.5L14.75 10.75" />
    </svg>
  );
}

/**
 * 6. Opportunities — Rising diagonal arrow breaking out of a rounded frame (external upside).
 */
export function IconOpportunities({ size = 24, ...props }: TiebreakrIconProps) {
  return (
    <svg {...baseProps(size, props)}>
      <path d="M5 17.5L10.25 12.25L13.5 15.5L19.5 8.5" />
      <path d="M14.75 8.5H19.5V13.25" />
      <path d="M4.5 20H19.5" />
    </svg>
  );
}

/**
 * 7. Threats — Rounded warning triangle with exclamation mark (external risk).
 */
export function IconThreats({ size = 24, ...props }: TiebreakrIconProps) {
  return (
    <svg {...baseProps(size, props)}>
      <path d="M10.45 4.65L3.65 16.75C2.95 17.98 3.84 19.5 5.25 19.5H18.75C20.16 19.5 21.05 17.98 20.35 16.75L13.55 4.65C12.85 3.4 11.15 3.4 10.45 4.65Z" />
      <path d="M12 9.5V13.25" />
      <circle cx="12" cy="16.25" r="0.65" fill="currentColor" stroke="none" />
    </svg>
  );
}

/**
 * 8. New Decision — Rounded tipping beam mark with a clean plus action.
 */
export function IconNewDecision({ size = 24, ...props }: TiebreakrIconProps) {
  return (
    <svg {...baseProps(size, props)}>
      <path d="M14 4H7.5C5.57 4 4 5.57 4 7.5V16.5C4 18.43 5.57 20 7.5 20H16.5C18.43 20 20 18.43 20 16.5V11" />
      <path d="M18 3.5V8.5" />
      <path d="M15.5 6H20.5" />
      <path d="M8 13.75L15 11.75" />
      <path d="M11.5 13V16.5" />
    </svg>
  );
}

/**
 * 9. History — Counter-clockwise arc with clock hands.
 */
export function IconHistory({ size = 24, ...props }: TiebreakrIconProps) {
  return (
    <svg {...baseProps(size, props)}>
      <path d="M4.25 12A7.75 7.75 0 1 0 6.5 6.5L4 8.75" />
      <path d="M4 4.75V8.75H8" />
      <path d="M12 8.25V12L14.75 13.75" />
    </svg>
  );
}

/**
 * 10. Share — Upward arrow emerging from a rounded tray.
 */
export function IconShare({ size = 24, ...props }: TiebreakrIconProps) {
  return (
    <svg {...baseProps(size, props)}>
      <path d="M12 14.5V4" />
      <path d="M8.5 7.5L12 4L15.5 7.5" />
      <path d="M5 13.5V17.5C5 18.88 6.12 20 7.5 20H16.5C17.88 20 19 18.88 19 17.5V13.5" />
    </svg>
  );
}

/**
 * 11. Delete — Rounded trash bin with clean geometric flutes.
 */
export function IconDelete({ size = 24, ...props }: TiebreakrIconProps) {
  return (
    <svg {...baseProps(size, props)}>
      <path d="M4.5 7H19.5" />
      <path d="M9.25 7V5.25C9.25 4.42 9.92 3.75 10.75 3.75H13.25C14.08 3.75 14.75 4.42 14.75 5.25V7" />
      <path d="M6.5 7L7.35 17.75C7.46 19.02 8.52 20 9.8 20H14.2C15.48 20 16.54 19.02 16.65 17.75L17.5 7" />
      <path d="M10.25 11V16" />
      <path d="M13.75 11V16" />
    </svg>
  );
}

export const TIEBREAKR_UI_ICONS = [
  { id: 'pros', label: 'Pros', category: 'Weighing', note: 'Circle + plus', Component: IconPros },
  { id: 'cons', label: 'Cons', category: 'Weighing', note: 'Rounded square + minus', Component: IconCons },
  {
    id: 'comparison-table',
    label: 'Comparison table',
    category: 'Frameworks',
    note: 'Structured matrix',
    Component: IconComparisonTable,
  },
  { id: 'strengths', label: 'Strengths', category: 'SWOT', note: 'Shield + upward chevron', Component: IconStrengths },
  { id: 'weaknesses', label: 'Weaknesses', category: 'SWOT', note: 'Dashed ring + down chevron', Component: IconWeaknesses },
  {
    id: 'opportunities',
    label: 'Opportunities',
    category: 'SWOT',
    note: 'Upward trend line',
    Component: IconOpportunities,
  },
  { id: 'threats', label: 'Threats', category: 'SWOT', note: 'Rounded alert triangle', Component: IconThreats },
  {
    id: 'new-decision',
    label: 'New decision',
    category: 'Actions',
    note: 'Tipping beam + plus',
    Component: IconNewDecision,
  },
  { id: 'history', label: 'History', category: 'Navigation', note: 'Rewind clock arc', Component: IconHistory },
  { id: 'share', label: 'Share', category: 'Actions', note: 'Upload from tray', Component: IconShare },
  { id: 'delete', label: 'Delete', category: 'Actions', note: 'Rounded bin', Component: IconDelete },
] as const;
