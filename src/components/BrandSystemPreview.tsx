import { useState } from 'react';
import { ArrowRight, Download, RotateCcw } from 'lucide-react';
import {
  TIEBREAKR_COLORS,
  TiebreakrLogoHorizontal,
  TiebreakrLogoStacked,
  TiebreakrSymbol,
} from '../brand/TiebreakrBrand';
import { IconCons, IconPros, TIEBREAKR_UI_ICONS } from '../brand/TiebreakrIcons';
import { TiebreakrLoader } from '../brand/TiebreakrLoader';
import { TiebreakrEmptyState } from '../brand/TiebreakrEmptyState';

interface BrandSystemPreviewProps {
  onOpenApp: () => void;
}

type MaskShape = 'circle' | 'squircle' | 'rounded' | 'square';

const MASK_STYLES: Record<MaskShape, string> = {
  circle: 'rounded-full',
  squircle: 'rounded-[28%]',
  rounded: 'rounded-[18%]',
  square: 'rounded-none',
};

const PALETTE_TOKENS = [
  {
    name: 'Ink',
    hex: TIEBREAKR_COLORS.ink,
    role: 'Primary text & dark surfaces',
    contrast: '16.4:1 AAA on Off-white',
    lightText: true,
    border: false,
  },
  {
    name: 'Violet',
    hex: TIEBREAKR_COLORS.violet,
    role: 'Primary brand & interactive accents',
    contrast: '5.1:1 AA on Off-white (large/UI) · #5235D6 6.7:1 AA body text',
    lightText: true,
    border: false,
  },
  {
    name: 'Coral',
    hex: TIEBREAKR_COLORS.coral,
    role: '"Winning side" accent & verdict bars',
    contrast: '6.1:1 AA with Ink text · Graphics & highlights only on light',
    lightText: false,
    border: false,
  },
  {
    name: 'Off-white',
    hex: TIEBREAKR_COLORS.offWhite,
    role: 'Light canvas & dark-mode wordmark',
    contrast: '16.4:1 AAA on Ink',
    lightText: false,
    border: true,
  },
] as const;

export function BrandSystemPreview({ onOpenApp }: BrandSystemPreviewProps) {
  const [maskShape, setMaskShape] = useState<MaskShape>('circle');
  const [showSafeZone, setShowSafeZone] = useState(true);
  const [loaderMode, setLoaderMode] = useState<'loop' | 'settle'>('loop');
  const [loaderReplayKey, setLoaderReplayKey] = useState(0);
  const [iconSurface, setIconSurface] = useState<'light' | 'dark'>('light');

  const handleReplaySettle = () => {
    setLoaderMode('settle');
    setLoaderReplayKey((k) => k + 1);
  };

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-[#1E1B2E]">
      {/* Sticky Top Bar */}
      <header className="sticky top-0 z-30 border-b border-[#1E1B2E]/10 bg-[#FAF9F6]/90 backdrop-blur-md">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <TiebreakrLogoHorizontal variant="light" height={32} className="shrink-0" />
            <span className="hidden sm:inline text-xs font-semibold text-[#1E1B2E]/60 border-l border-[#1E1B2E]/15 pl-3 truncate">
              Brand Identity &amp; Asset Kit
            </span>
          </div>

          <button
            type="button"
            onClick={onOpenApp}
            className="min-h-[44px] inline-flex items-center gap-2 px-4 text-xs sm:text-sm font-semibold rounded-2xl bg-[#1E1B2E] text-[#FAF9F6] hover:bg-[#2E2945] active:scale-[0.98] transition-all whitespace-nowrap shrink-0"
          >
            <span>Open Tiebreakr app</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-14">
        {/* Hero Overview */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center pb-10 border-b border-[#1E1B2E]/10">
          <div className="lg:col-span-7 space-y-4">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#5235D6]">
              Direction 01 · Fulcrum Dot
            </p>
            <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-[-0.03em] leading-[1.08] text-[#1E1B2E]">
              Tiebreakr Brand System
            </h1>
            <p className="text-base text-[#1E1B2E]/78 leading-relaxed max-w-2xl">
              Complete hand-coded SVG &amp; PNG identity kit for{' '}
              <strong className="font-semibold text-[#1E1B2E]">Tiebreakr</strong> —{' '}
              <em>&ldquo;Your AI second opinion.&rdquo;</em> Built around a geometric tipping
              balance beam that captures the exact moment a tie breaks toward the Coral winning
              side, with WCAG AA contrast and non-color-only Pros/Cons cues throughout.
            </p>
          </div>

          <div className="lg:col-span-5 rounded-3xl bg-[#1E1B2E] p-8 flex flex-col items-center justify-center text-center shadow-[0_12px_36px_rgba(30,27,46,0.12)]">
            <TiebreakrLogoStacked variant="dark" height={152} />
          </div>
        </section>

        {/* Palette & Typeface */}
        <section className="space-y-6" aria-labelledby="palette-heading">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
            <div>
              <h2
                id="palette-heading"
                className="font-display text-2xl font-bold tracking-[-0.025em] text-[#1E1B2E]"
              >
                Colour Palette &amp; Typeface
              </h2>
              <p className="text-sm text-[#1E1B2E]/70 mt-1">
                Exact brand colours paired with WCAG AA contrast guidance and rounded geometric sans-serif typography.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {PALETTE_TOKENS.map((token) => (
              <div
                key={token.name}
                className="rounded-3xl bg-white border border-[#1E1B2E]/10 overflow-hidden flex flex-col"
              >
                <div
                  className={`h-24 p-4 flex items-end justify-between ${
                    token.border ? 'border-b border-[#1E1B2E]/10' : ''
                  }`}
                  style={{ backgroundColor: token.hex }}
                >
                  <span
                    className={`font-display text-base font-bold ${
                      token.lightText ? 'text-[#FAF9F6]' : 'text-[#1E1B2E]'
                    }`}
                  >
                    {token.name}
                  </span>
                  <span
                    className={`font-mono text-xs font-semibold ${
                      token.lightText ? 'text-[#FAF9F6]/85' : 'text-[#1E1B2E]/80'
                    }`}
                  >
                    {token.hex}
                  </span>
                </div>
                <div className="p-4 space-y-1.5 flex-1">
                  <p className="text-xs font-semibold text-[#1E1B2E]">{token.role}</p>
                  <p className="text-xs text-[#1E1B2E]/68 leading-relaxed">{token.contrast}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="rounded-3xl bg-white border border-[#1E1B2E]/10 p-6 space-y-2">
              <div className="text-xs font-mono font-semibold text-[#5235D6]">
                Display &amp; Wordmark · Sora (600 / 700)
              </div>
              <div className="font-display text-3xl font-bold tracking-[-0.03em] text-[#1E1B2E]">
                Tiebreakr breaks the tie.
              </div>
              <p className="text-xs text-[#1E1B2E]/68">
                Aa Bb Cc Dd Ee Ff Gg Hh Ii Jj Kk Ll Mm Nn Oo Pp Qq Rr Ss Tt Uu Vv Ww Xx Yy Zz · 0123456789
              </p>
            </div>
            <div className="rounded-3xl bg-white border border-[#1E1B2E]/10 p-6 space-y-2">
              <div className="text-xs font-mono font-semibold text-[#5235D6]">
                UI &amp; Body · Plus Jakarta Sans (400 / 500 / 600 / 700)
              </div>
              <div className="text-lg font-medium text-[#1E1B2E] leading-snug">
                Your AI second opinion for everyday trade-offs, pros and cons, comparison tables, and SWOT clarity.
              </div>
              <p className="text-xs text-[#1E1B2E]/68">
                Clean, friendly geometric proportions engineered for high readability on mobile and desktop screens.
              </p>
            </div>
          </div>
        </section>

        {/* Deliverables 1–4: Logo Lockups & Colour Variations */}
        <section className="space-y-6" aria-labelledby="logos-heading">
          <div>
            <p className="text-xs font-mono font-semibold text-[#5235D6]">Deliverables 1 – 4</p>
            <h2
              id="logos-heading"
              className="font-display text-2xl font-bold tracking-[-0.025em] text-[#1E1B2E] mt-0.5"
            >
              Logo System — Horizontal, Stacked, Symbol &amp; Colour Variants
            </h2>
            <p className="text-sm text-[#1E1B2E]/70 mt-1">
              Hand-coded SVGs across light, dark, and true single-colour (1-ink) treatments. In single-colour mode, the lighter dot becomes a hollow ring so the winning side remains unmistakable without colour.
            </p>
          </div>

          {/* 1. Primary Horizontal Logo */}
          <div className="space-y-3">
            <h3 className="font-display text-base font-bold text-[#1E1B2E]">
              1. Primary Logo (Horizontal)
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[
                {
                  label: 'Light surface (Full colour)',
                  variant: 'light' as const,
                  bg: '#FAF9F6',
                  darkCard: false,
                  href: '/brand/tiebreakr-logo-horizontal-light.svg',
                },
                {
                  label: 'Dark Ink surface (Full colour)',
                  variant: 'dark' as const,
                  bg: '#1E1B2E',
                  darkCard: true,
                  href: '/brand/tiebreakr-logo-horizontal-dark.svg',
                },
                {
                  label: 'Single-colour Ink (1-ink light)',
                  variant: 'mono-dark' as const,
                  bg: '#FAF9F6',
                  darkCard: false,
                  href: '/brand/tiebreakr-logo-horizontal-mono-dark.svg',
                },
                {
                  label: 'Single-colour Off-white (1-ink dark)',
                  variant: 'mono-light' as const,
                  bg: '#1E1B2E',
                  darkCard: true,
                  href: '/brand/tiebreakr-logo-horizontal-mono-light.svg',
                },
              ].map((card) => (
                <div
                  key={card.href}
                  className="rounded-3xl border border-[#1E1B2E]/12 overflow-hidden flex flex-col"
                  style={{ backgroundColor: card.bg }}
                >
                  <div className="px-6 py-10 flex items-center justify-center flex-1">
                    <TiebreakrLogoHorizontal variant={card.variant} height={46} />
                  </div>
                  <div
                    className={`px-5 py-3 flex items-center justify-between gap-3 border-t text-xs ${
                      card.darkCard
                        ? 'border-[#FAF9F6]/12 text-[#FAF9F6]/80'
                        : 'border-[#1E1B2E]/10 text-[#1E1B2E]/75'
                    }`}
                  >
                    <span className="font-medium">{card.label}</span>
                    <a
                      href={card.href}
                      download
                      className={`inline-flex items-center gap-1.5 font-semibold hover:underline ${
                        card.darkCard ? 'text-[#FAF9F6]' : 'text-[#5235D6]'
                      }`}
                    >
                      <Download className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>SVG</span>
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* 2. Stacked Logo with Tagline */}
          <div className="space-y-3">
            <h3 className="font-display text-base font-bold text-[#1E1B2E]">
              2. Stacked Logo with Tagline
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {[
                {
                  label: 'Light (Full colour)',
                  variant: 'light' as const,
                  bg: '#FAF9F6',
                  darkCard: false,
                  href: '/brand/tiebreakr-logo-stacked-light.svg',
                },
                {
                  label: 'Dark (Full colour)',
                  variant: 'dark' as const,
                  bg: '#1E1B2E',
                  darkCard: true,
                  href: '/brand/tiebreakr-logo-stacked-dark.svg',
                },
                {
                  label: 'Single-colour Ink',
                  variant: 'mono-dark' as const,
                  bg: '#FAF9F6',
                  darkCard: false,
                  href: '/brand/tiebreakr-logo-stacked-mono-dark.svg',
                },
              ].map((card) => (
                <div
                  key={card.href}
                  className="rounded-3xl border border-[#1E1B2E]/12 overflow-hidden flex flex-col"
                  style={{ backgroundColor: card.bg }}
                >
                  <div className="px-6 py-8 flex items-center justify-center flex-1">
                    <TiebreakrLogoStacked variant={card.variant} height={132} />
                  </div>
                  <div
                    className={`px-5 py-3 flex items-center justify-between gap-2 border-t text-xs ${
                      card.darkCard
                        ? 'border-[#FAF9F6]/12 text-[#FAF9F6]/80'
                        : 'border-[#1E1B2E]/10 text-[#1E1B2E]/75'
                    }`}
                  >
                    <span className="font-medium">{card.label}</span>
                    <a
                      href={card.href}
                      download
                      className={`inline-flex items-center gap-1 font-semibold hover:underline ${
                        card.darkCard ? 'text-[#FAF9F6]' : 'text-[#5235D6]'
                      }`}
                    >
                      <Download className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>SVG</span>
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* 3. Standalone Symbol & 16px Legibility Test */}
          <div className="space-y-3">
            <h3 className="font-display text-base font-bold text-[#1E1B2E]">
              3. Standalone Symbol &amp; Micro-Scale Legibility
            </h3>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
              <div className="lg:col-span-8 rounded-3xl bg-white border border-[#1E1B2E]/10 p-6 flex flex-wrap items-end justify-around gap-6">
                {[
                  { size: 64, label: '64px' },
                  { size: 48, label: '48px' },
                  { size: 32, label: '32px' },
                  { size: 24, label: '24px' },
                  { size: 16, label: '16px' },
                ].map((item) => (
                  <div key={item.size} className="flex flex-col items-center gap-2">
                    <TiebreakrSymbol variant="light" size={item.size} />
                    <span className="font-mono text-xs text-[#1E1B2E]/65">{item.label}</span>
                  </div>
                ))}
                <div className="flex flex-col items-center gap-2 pl-4 border-l border-[#1E1B2E]/10">
                  <TiebreakrSymbol variant="mono-dark" size={48} />
                  <span className="font-mono text-xs text-[#1E1B2E]/65">1-Ink</span>
                </div>
              </div>

              <div className="lg:col-span-4 rounded-3xl bg-[#1E1B2E] text-[#FAF9F6] p-6 flex flex-col justify-between gap-4">
                <div className="flex items-center justify-around">
                  <TiebreakrSymbol variant="dark" size={56} />
                  <TiebreakrSymbol variant="mono-light" size={56} />
                </div>
                <div className="flex items-center justify-between text-xs border-t border-[#FAF9F6]/12 pt-3">
                  <span className="text-[#FAF9F6]/75">Symbol files</span>
                  <div className="flex items-center gap-3">
                    <a
                      href="/brand/tiebreakr-symbol-light.svg"
                      download
                      className="font-semibold text-[#FAF9F6] hover:underline"
                    >
                      Light SVG
                    </a>
                    <a
                      href="/brand/tiebreakr-symbol-dark.svg"
                      download
                      className="font-semibold text-[#FAF9F6] hover:underline"
                    >
                      Dark SVG
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Deliverables 5 & 6: Favicon & App Icons + Maskable Preview */}
        <section className="space-y-6" aria-labelledby="icons-heading">
          <div>
            <p className="text-xs font-mono font-semibold text-[#5235D6]">Deliverables 5 – 6</p>
            <h2
              id="icons-heading"
              className="font-display text-2xl font-bold tracking-[-0.025em] text-[#1E1B2E] mt-0.5"
            >
              Favicon, App Icons &amp; Maskable Safe-Zone Icon
            </h2>
            <p className="text-sm text-[#1E1B2E]/70 mt-1">
              Connected in <code className="font-mono text-xs bg-[#1E1B2E]/6 px-1.5 py-0.5 rounded">index.html</code> and{' '}
              <code className="font-mono text-xs bg-[#1E1B2E]/6 px-1.5 py-0.5 rounded">/manifest.webmanifest</code>.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Standard Favicons + PNG sizes */}
            <div className="lg:col-span-7 rounded-3xl bg-white border border-[#1E1B2E]/10 p-6 space-y-6">
              {/* Browser Tab Preview */}
              <div className="space-y-2">
                <div className="text-xs font-semibold text-[#1E1B2E]/65">
                  Live Browser Tab Preview (16px SVG Favicon)
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="rounded-2xl bg-[#EAE8E1] px-3.5 py-2.5 flex items-center gap-2.5 border border-[#1E1B2E]/8">
                    <img src="/favicon.svg" alt="Tiebreakr SVG favicon" width={16} height={16} />
                    <span className="text-xs font-medium text-[#1E1B2E] truncate">
                      Tiebreakr — Your AI second opinion
                    </span>
                  </div>
                  <div className="rounded-2xl bg-[#1E1B2E] px-3.5 py-2.5 flex items-center gap-2.5">
                    <img src="/favicon.svg" alt="Tiebreakr SVG favicon on dark tab" width={16} height={16} />
                    <span className="text-xs font-medium text-[#FAF9F6] truncate">
                      Tiebreakr — Your AI second opinion
                    </span>
                  </div>
                </div>
              </div>

              {/* Generated Files Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-2 border-t border-[#1E1B2E]/8">
                {[
                  {
                    src: '/favicon.svg',
                    title: 'Favicon SVG',
                    spec: 'Vector',
                    previewSize: 40,
                  },
                  {
                    src: '/favicon-32x32.png',
                    title: 'Favicon PNG',
                    spec: '32×32',
                    previewSize: 32,
                  },
                  {
                    src: '/icons/apple-touch-icon.png',
                    title: 'Apple Touch',
                    spec: '180×180 PNG',
                    previewSize: 56,
                    rounded: 'rounded-[13px]',
                  },
                  {
                    src: '/icons/icon-192x192.png',
                    title: 'App Icon 192',
                    spec: '192×192 PNG',
                    previewSize: 56,
                  },
                ].map((asset) => (
                  <div
                    key={asset.src}
                    className="rounded-2xl bg-[#FAF9F6] border border-[#1E1B2E]/8 p-4 flex flex-col items-center justify-between gap-3 text-center"
                  >
                    <div className="h-16 flex items-center justify-center">
                      <img
                        src={asset.src}
                        alt={asset.title}
                        width={asset.previewSize}
                        height={asset.previewSize}
                        className={asset.rounded ?? ''}
                      />
                    </div>
                    <div className="space-y-1">
                      <div className="text-xs font-semibold text-[#1E1B2E]">{asset.title}</div>
                      <div className="text-[11px] font-mono text-[#1E1B2E]/60">{asset.spec}</div>
                      <a
                        href={asset.src}
                        download
                        className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#5235D6] hover:underline"
                      >
                        <Download className="w-3 h-3" aria-hidden="true" />
                        <span>Download</span>
                      </a>
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex items-center justify-between gap-4 pt-3 border-t border-[#1E1B2E]/8">
                <div className="flex items-center gap-3.5">
                  <img
                    src="/icons/icon-512x512.png"
                    alt="Tiebreakr 512x512 app icon"
                    width={64}
                    height={64}
                  />
                  <div>
                    <div className="text-sm font-semibold text-[#1E1B2E]">
                      High-Resolution App Icon (512×512 PNG)
                    </div>
                    <div className="text-xs font-mono text-[#1E1B2E]/60">
                      /icons/icon-512x512.png · purpose: &quot;any&quot;
                    </div>
                  </div>
                </div>
                <a
                  href="/icons/icon-512x512.png"
                  download
                  className="min-h-[44px] px-3.5 inline-flex items-center gap-1.5 text-xs font-semibold rounded-xl border border-[#1E1B2E]/15 text-[#1E1B2E] hover:bg-[#1E1B2E]/5 transition-colors shrink-0"
                >
                  <Download className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>PNG</span>
                </a>
              </div>
            </div>

            {/* Interactive Maskable Icon Safe-Zone Inspector */}
            <div className="lg:col-span-5 rounded-3xl bg-white border border-[#1E1B2E]/10 p-6 flex flex-col justify-between gap-5">
              <div className="space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-display text-base font-bold text-[#1E1B2E]">
                    Maskable Icon (512×512 PNG)
                  </h3>
                  <a
                    href="/icons/icon-maskable-512x512.png"
                    download
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#5235D6] hover:underline"
                  >
                    <Download className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>PNG</span>
                  </a>
                </div>
                <p className="text-xs text-[#1E1B2E]/68 leading-relaxed">
                  Full-bleed Ink canvas with the Fulcrum Dot seated comfortably inside the central 66% zone (17% padding all around), preventing clipping under any Android launcher mask.
                </p>
              </div>

              <div className="py-4 flex items-center justify-center bg-[#FAF9F6] rounded-2xl border border-[#1E1B2E]/8">
                <div className="relative w-40 h-40">
                  <img
                    src="/icons/icon-maskable-512x512.png"
                    alt="Tiebreakr maskable icon preview"
                    className={`w-40 h-40 object-cover transition-all duration-300 shadow-md ${MASK_STYLES[maskShape]}`}
                  />
                  {showSafeZone && (
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-[10%] rounded-full border-2 border-dashed border-[#FF6B5E]/90"
                    />
                  )}
                </div>
              </div>

              <div className="space-y-3">
                <div className="grid grid-cols-4 gap-1.5">
                  {(['circle', 'squircle', 'rounded', 'square'] as MaskShape[]).map((shape) => (
                    <button
                      key={shape}
                      type="button"
                      onClick={() => setMaskShape(shape)}
                      className={`min-h-[38px] rounded-xl text-xs font-semibold capitalize transition-colors ${
                        maskShape === shape
                          ? 'bg-[#1E1B2E] text-[#FAF9F6]'
                          : 'bg-[#FAF9F6] text-[#1E1B2E]/75 border border-[#1E1B2E]/12 hover:border-[#1E1B2E]/30'
                      }`}
                    >
                      {shape}
                    </button>
                  ))}
                </div>

                <label className="flex items-center gap-2 text-xs font-medium text-[#1E1B2E]/80 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={showSafeZone}
                    onChange={(e) => setShowSafeZone(e.target.checked)}
                    className="w-4 h-4 rounded accent-[#6C4DF6]"
                  />
                  <span>Show Android 80% safe-zone guide ring</span>
                </label>
              </div>
            </div>
          </div>
        </section>

        {/* Deliverable 7: Social Sharing Card (1200x630 PNG) */}
        <section className="space-y-6" aria-labelledby="social-heading">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div>
              <p className="text-xs font-mono font-semibold text-[#5235D6]">Deliverable 7</p>
              <h2
                id="social-heading"
                className="font-display text-2xl font-bold tracking-[-0.025em] text-[#1E1B2E] mt-0.5"
              >
                Social Sharing Image (1200×630 PNG)
              </h2>
              <p className="text-sm text-[#1E1B2E]/70 mt-1">
                Connected via <code className="font-mono text-xs bg-[#1E1B2E]/6 px-1.5 py-0.5 rounded">og:image</code> and{' '}
                <code className="font-mono text-xs bg-[#1E1B2E]/6 px-1.5 py-0.5 rounded">twitter:image</code> for Slack, Discord, X, iMessage, and LinkedIn previews.
              </p>
            </div>
            <a
              href="/og-image.png"
              download
              className="min-h-[44px] px-4 inline-flex items-center gap-2 text-xs font-semibold rounded-2xl border border-[#1E1B2E]/15 bg-white text-[#1E1B2E] hover:bg-[#1E1B2E]/5 transition-colors whitespace-nowrap self-start sm:self-auto"
            >
              <Download className="w-4 h-4" aria-hidden="true" />
              <span>Download 1200×630 PNG</span>
            </a>
          </div>

          <div className="rounded-3xl bg-white border border-[#1E1B2E]/10 overflow-hidden shadow-[0_8px_28px_rgba(30,27,46,0.06)]">
            <img
              src="/og-image.png"
              alt="Tiebreakr 1200x630 social sharing preview card"
              width={1200}
              height={630}
              className="w-full h-auto block"
            />
            <div className="px-6 py-4 bg-[#FAF9F6] border-t border-[#1E1B2E]/8 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <div className="text-xs font-mono text-[#1E1B2E]/55">tiebreakr.app</div>
                <div className="text-sm font-bold text-[#1E1B2E]">
                  Tiebreakr — Your AI second opinion
                </div>
                <div className="text-xs text-[#1E1B2E]/70">
                  Weigh tough decisions with clarity using AI-assisted pros and cons lists, comparison tables, and SWOT analyses.
                </div>
              </div>
              <span className="text-xs font-mono text-[#1E1B2E]/60 whitespace-nowrap">
                1200 × 630 PNG
              </span>
            </div>
          </div>
        </section>

        {/* Deliverable 8: 11 UI Icons in One Consistent Line Style */}
        <section className="space-y-6" aria-labelledby="ui-icons-heading">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div>
              <p className="text-xs font-mono font-semibold text-[#5235D6]">Deliverable 8</p>
              <h2
                id="ui-icons-heading"
                className="font-display text-2xl font-bold tracking-[-0.025em] text-[#1E1B2E] mt-0.5"
              >
                UI Icon Set (11 Hand-Coded Line Icons)
              </h2>
              <p className="text-sm text-[#1E1B2E]/70 mt-1">
                Uniform 24×24 grid, 1.85px stroke, rounded caps and joins matching Tiebreakr&apos;s geometric beam language.
              </p>
            </div>

            <div className="inline-flex p-1 rounded-2xl bg-[#1E1B2E]/8 self-start sm:self-auto">
              {(['light', 'dark'] as const).map((surface) => (
                <button
                  key={surface}
                  type="button"
                  onClick={() => setIconSurface(surface)}
                  className={`min-h-[36px] px-3.5 rounded-xl text-xs font-semibold capitalize transition-colors ${
                    iconSurface === surface
                      ? 'bg-[#1E1B2E] text-[#FAF9F6]'
                      : 'text-[#1E1B2E]/75 hover:text-[#1E1B2E]'
                  }`}
                >
                  {surface}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3.5">
            {TIEBREAKR_UI_ICONS.map(({ id, label, category, note, Component }) => (
              <div
                key={id}
                className={`rounded-2xl p-4 border flex flex-col justify-between gap-4 transition-colors ${
                  iconSurface === 'dark'
                    ? 'bg-[#1E1B2E] border-[#FAF9F6]/12 text-[#FAF9F6]'
                    : 'bg-white border-[#1E1B2E]/10 text-[#1E1B2E]'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span
                    className={`text-[11px] font-mono ${
                      iconSurface === 'dark' ? 'text-[#FAF9F6]/60' : 'text-[#1E1B2E]/55'
                    }`}
                  >
                    {category}
                  </span>
                  <a
                    href={`/brand/icons/${id}.svg`}
                    download
                    aria-label={`Download ${label} SVG icon`}
                    className={`p-1 rounded-lg hover:bg-current/10 transition-colors ${
                      iconSurface === 'dark' ? 'text-[#FAF9F6]/75' : 'text-[#5235D6]'
                    }`}
                  >
                    <Download className="w-3.5 h-3.5" aria-hidden="true" />
                  </a>
                </div>

                <div className="flex items-center gap-4 py-1">
                  <Component size={28} aria-hidden="true" />
                  <Component size={18} className="opacity-70" aria-hidden="true" />
                </div>

                <div>
                  <div className="text-sm font-semibold">{label}</div>
                  <div
                    className={`text-xs mt-0.5 ${
                      iconSurface === 'dark' ? 'text-[#FAF9F6]/65' : 'text-[#1E1B2E]/62'
                    }`}
                  >
                    {note}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Non-color-only Pros vs Cons Accessibility Specimen */}
          <div className="rounded-3xl bg-white border border-[#1E1B2E]/10 p-6 space-y-4">
            <div className="space-y-1">
              <h3 className="font-display text-base font-bold text-[#1E1B2E]">
                Accessibility Pattern: Pros vs. Cons Never Rely on Colour Alone
              </h3>
              <p className="text-xs text-[#1E1B2E]/70 leading-relaxed">
                Pros pair a <strong>circular outline + plus (+)</strong> and an explicit &ldquo;PRO&rdquo; label; Cons pair a <strong>rounded square + minus (−)</strong> and an explicit &ldquo;CON&rdquo; label. Even in full grayscale, both categories remain immediately scannable.
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="rounded-2xl bg-[#FAF9F6] border border-[#1E1B2E]/10 p-4 flex items-start gap-3">
                <span className="mt-0.5 text-[#5235D6] shrink-0">
                  <IconPros size={20} aria-hidden="true" />
                </span>
                <div className="space-y-0.5">
                  <div className="text-xs font-mono font-semibold text-[#5235D6]">
                    PRO · +4 WEIGHT
                  </div>
                  <div className="text-sm font-semibold text-[#1E1B2E]">
                    Flexible remote schedule saves 6 hours/week
                  </div>
                </div>
              </div>
              <div className="rounded-2xl bg-[#FAF9F6] border border-[#1E1B2E]/10 p-4 flex items-start gap-3">
                <span className="mt-0.5 text-[#B8342A] shrink-0">
                  <IconCons size={20} aria-hidden="true" />
                </span>
                <div className="space-y-0.5">
                  <div className="text-xs font-mono font-semibold text-[#B8342A]">
                    CON · −3 WEIGHT
                  </div>
                  <div className="text-sm font-semibold text-[#1E1B2E]">
                    Fewer spontaneous whiteboard sessions with teammates
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Deliverables 9 & 10: Loading Animation & Empty-State Illustration */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6" aria-labelledby="motion-heading">
          {/* 9. Loading Animation */}
          <div className="lg:col-span-5 rounded-3xl bg-white border border-[#1E1B2E]/10 p-6 flex flex-col justify-between gap-6">
            <div className="space-y-1">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-mono font-semibold text-[#5235D6]">Deliverable 9</p>
                <a
                  href="/brand/tiebreakr-loader.svg"
                  download
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#5235D6] hover:underline"
                >
                  <Download className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>SVG</span>
                </a>
              </div>
              <h2
                id="motion-heading"
                className="font-display text-2xl font-bold tracking-[-0.025em] text-[#1E1B2E]"
              >
                Rock &amp; Settle Loader
              </h2>
              <p className="text-sm text-[#1E1B2E]/70">
                The beam rocks across the fulcrum to weigh options, rebounds gently, then settles decisively onto the Coral winning side. Respects{' '}
                <code className="font-mono text-xs">prefers-reduced-motion</code>.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-2xl bg-[#FAF9F6] border border-[#1E1B2E]/8 py-8 flex flex-col items-center justify-center gap-3">
                <TiebreakrLoader
                  key={`light-${loaderMode}-${loaderReplayKey}`}
                  variant="light"
                  mode={loaderMode}
                  size={76}
                />
                <span className="text-xs font-medium text-[#1E1B2E]/70">Light surface</span>
              </div>
              <div className="rounded-2xl bg-[#1E1B2E] py-8 flex flex-col items-center justify-center gap-3">
                <TiebreakrLoader
                  key={`dark-${loaderMode}-${loaderReplayKey}`}
                  variant="dark"
                  mode={loaderMode}
                  size={76}
                />
                <span className="text-xs font-medium text-[#FAF9F6]/75">Dark Ink</span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setLoaderMode('loop')}
                className={`flex-1 min-h-[42px] rounded-2xl text-xs font-semibold transition-colors ${
                  loaderMode === 'loop'
                    ? 'bg-[#1E1B2E] text-[#FAF9F6]'
                    : 'bg-[#FAF9F6] text-[#1E1B2E] border border-[#1E1B2E]/15 hover:bg-[#1E1B2E]/5'
                }`}
              >
                Continuous loop
              </button>
              <button
                type="button"
                onClick={handleReplaySettle}
                className={`flex-1 min-h-[42px] inline-flex items-center justify-center gap-1.5 rounded-2xl text-xs font-semibold transition-colors ${
                  loaderMode === 'settle'
                    ? 'bg-[#6C4DF6] text-white'
                    : 'bg-[#FAF9F6] text-[#1E1B2E] border border-[#1E1B2E]/15 hover:bg-[#1E1B2E]/5'
                }`}
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Replay settle</span>
              </button>
            </div>
          </div>

          {/* 10. Empty-State Illustration */}
          <div className="lg:col-span-7 rounded-3xl bg-white border border-[#1E1B2E]/10 p-6 flex flex-col justify-between gap-6">
            <div className="space-y-1">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-mono font-semibold text-[#5235D6]">Deliverable 10</p>
                <a
                  href="/brand/tiebreakr-empty-state.svg"
                  download
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#5235D6] hover:underline"
                >
                  <Download className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>SVG</span>
                </a>
              </div>
              <h2 className="font-display text-2xl font-bold tracking-[-0.025em] text-[#1E1B2E]">
                Empty-State Illustration — &ldquo;No decisions yet&rdquo;
              </h2>
              <p className="text-sm text-[#1E1B2E]/70">
                An unbroken, level balance beam waiting for the user&apos;s first two options to tip the scale.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="rounded-2xl bg-[#FAF9F6] border border-[#1E1B2E]/8 p-6 flex flex-col items-center text-center gap-3">
                <TiebreakrEmptyState variant="light" width={210} />
                <div className="space-y-1">
                  <div className="font-display text-base font-bold text-[#1E1B2E]">
                    No decisions yet
                  </div>
                  <p className="text-xs text-[#1E1B2E]/70 leading-relaxed">
                    Type a choice you&apos;re stuck on and let Tiebreakr weigh the trade-offs.
                  </p>
                </div>
              </div>

              <div className="rounded-2xl bg-[#1E1B2E] p-6 flex flex-col items-center text-center gap-3">
                <TiebreakrEmptyState variant="dark" width={210} />
                <div className="space-y-1">
                  <div className="font-display text-base font-bold text-[#FAF9F6]">
                    No decisions yet
                  </div>
                  <p className="text-xs text-[#FAF9F6]/72 leading-relaxed">
                    Type a choice you&apos;re stuck on and let Tiebreakr weigh the trade-offs.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
