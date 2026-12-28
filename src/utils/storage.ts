import type { DecisionRecord } from '../types/decision';

const DECISIONS_KEY = 'tiebreakr_decisions_v1';
const THEME_KEY = 'tiebreakr_theme_v1';

export type ThemeMode = 'light' | 'dark';

export interface StarterExample {
  label: string;
  prompt: string;
  options: string[];
  context: string;
}

export const STARTER_EXAMPLES: StarterExample[] = [
  {
    label: 'Career move',
    prompt: 'Should I join a 25-person Series A startup as Head of Product or stay at my stable public tech company?',
    options: ['Join Series A Startup', 'Stay at Public Company'],
    context: '15% lower base salary at the startup with meaningful equity, planning to buy a home in 2 years.',
  },
  {
    label: 'Vehicle purchase',
    prompt: 'Should I buy a certified pre-owned hybrid SUV or lease a new electric crossover?',
    options: ['Buy Used Hybrid SUV', 'Lease New EV Crossover'],
    context: 'Drive about 11,000 miles a year, apartment building has shared Level 2 chargers, 4-year budget focus.',
  },
  {
    label: 'Software stack',
    prompt: 'Should our 6-engineer team build our customer analytics feature in-house or integrate a third-party BI SDK?',
    options: ['Build In-House', 'Integrate Third-Party SDK'],
    context: 'Need to ship v1 in 8 weeks; enterprise clients ask for custom drill-downs and strict data residency.',
  },
  {
    label: 'Relocation',
    prompt: 'Should I move from Chicago to Lisbon for two years on a remote work arrangement or stay put?',
    options: ['Relocate to Lisbon', 'Stay in Chicago'],
    context: 'Remote-friendly US employer (6-hour timezone overlap needed), family lives in the Midwest.',
  },
];

export function loadDecisions(): DecisionRecord[] {
  try {
    const raw = window.localStorage.getItem(DECISIONS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed as DecisionRecord[];
  } catch {
    return [];
  }
}

export function saveDecisions(decisions: DecisionRecord[]): void {
  try {
    window.localStorage.setItem(DECISIONS_KEY, JSON.stringify(decisions));
  } catch {
    // Ignore storage quota issues gracefully
  }
}

export function loadTheme(): ThemeMode {
  try {
    const saved = window.localStorage.getItem(THEME_KEY);
    if (saved === 'dark' || saved === 'light') return saved;
  } catch {
    // Ignore storage errors
  }
  return 'light';
}

export function saveTheme(theme: ThemeMode): void {
  try {
    window.localStorage.setItem(THEME_KEY, theme);
  } catch {
    // Ignore storage errors
  }
}

export function formatRelativeDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  const diffMs = Date.now() - date.getTime();
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 7) return `${days}d ago`;
  return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}
