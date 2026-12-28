import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const PUBLIC = path.join(ROOT, 'public');
const BRAND = path.join(PUBLIC, 'brand');
const ICONS_SVG = path.join(BRAND, 'icons');
const ICONS_PNG = path.join(PUBLIC, 'icons');

for (const dir of [PUBLIC, BRAND, ICONS_SVG, ICONS_PNG]) {
  fs.mkdirSync(dir, { recursive: true });
}

const C = {
  ink: '#1E1B2E',
  violet: '#6C4DF6',
  coral: '#FF6B5E',
  offWhite: '#FAF9F6',
};

function symbolInner(variant) {
  const isMono = variant === 'mono-dark' || variant === 'mono-light';
  const structure =
    variant === 'dark' || variant === 'mono-light' ? C.offWhite : C.ink;
  const left = isMono ? structure : C.violet;
  const right = isMono ? structure : C.coral;

  const leftDot = isMono
    ? `<circle cx="14.5" cy="20.25" r="5" fill="none" stroke="${left}" stroke-width="3"/>`
    : `<circle cx="14.5" cy="20.25" r="6.5" fill="${left}"/>`;

  return `
  <path d="M32 37.5L43 55C44.1 56.8 42.8 59 40.7 59H23.3C21.2 59 19.9 56.8 21 55L32 37.5Z" fill="${structure}"/>
  <g transform="translate(32,33) rotate(11) translate(-32,-33)">
    <rect x="6" y="29.25" width="52" height="7.5" rx="3.75" fill="${structure}"/>
    ${leftDot}
    <circle cx="49" cy="18.25" r="8.5" fill="${right}"/>
  </g>`.trim();
}

function buildSymbolSvg(variant) {
  return `<svg width="64" height="64" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
  ${symbolInner(variant)}
</svg>
`;
}

function buildHorizontalSvg(variant) {
  const structure =
    variant === 'dark' || variant === 'mono-light' ? C.offWhite : C.ink;
  return `<svg width="236" height="64" viewBox="0 0 236 64" fill="none" xmlns="http://www.w3.org/2000/svg">
  ${symbolInner(variant)}
  <text x="76" y="43.5" fill="${structure}" font-family="'Sora', 'Plus Jakarta Sans', 'Noto Sans', sans-serif" font-weight="700" font-size="33" letter-spacing="-1.1">Tiebreakr</text>
</svg>
`;
}

function buildStackedSvg(variant) {
  const structure =
    variant === 'dark' || variant === 'mono-light' ? C.offWhite : C.ink;
  const taglineOpacity =
    variant === 'dark' || variant === 'mono-light' ? '0.78' : '0.72';
  return `<svg width="220" height="146" viewBox="0 0 220 146" fill="none" xmlns="http://www.w3.org/2000/svg">
  <g transform="translate(78,6)">
    ${symbolInner(variant)}
  </g>
  <text x="110" y="108" text-anchor="middle" fill="${structure}" font-family="'Sora', 'Plus Jakarta Sans', 'Noto Sans', sans-serif" font-weight="700" font-size="34" letter-spacing="-1.1">Tiebreakr</text>
  <text x="110" y="132" text-anchor="middle" fill="${structure}" fill-opacity="${taglineOpacity}" font-family="'Plus Jakarta Sans', 'Noto Sans', sans-serif" font-weight="600" font-size="13.5" letter-spacing="-0.1">Your AI second opinion</text>
</svg>
`;
}

// 1-4: Logos (Horizontal, Stacked, Symbol) in light, dark, mono-dark, mono-light
const variants = ['light', 'dark', 'mono-dark', 'mono-light'];
for (const v of variants) {
  fs.writeFileSync(path.join(BRAND, `tiebreakr-symbol-${v}.svg`), buildSymbolSvg(v));
  fs.writeFileSync(path.join(BRAND, `tiebreakr-logo-horizontal-${v}.svg`), buildHorizontalSvg(v));
  fs.writeFileSync(path.join(BRAND, `tiebreakr-logo-stacked-${v}.svg`), buildStackedSvg(v));
}

// 5: Favicon SVG (high-contrast Ink tile with crisp Fulcrum Dot mark)
const faviconSvg = `<svg width="64" height="64" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
  <rect width="64" height="64" rx="15" fill="${C.ink}"/>
  <g transform="translate(6.4,5.4) scale(0.8)">
    ${symbolInner('dark')}
  </g>
</svg>
`;
fs.writeFileSync(path.join(PUBLIC, 'favicon.svg'), faviconSvg);
fs.writeFileSync(path.join(BRAND, 'tiebreakr-favicon.svg'), faviconSvg);

// 6: App icons source SVGs
// Standard square full-bleed (512x512 viewBox) - works for iOS apple-touch-icon, 192, 512
const appIconFullBleedSvg = `<svg width="512" height="512" viewBox="0 0 512 512" fill="none" xmlns="http://www.w3.org/2000/svg">
  <rect width="512" height="512" fill="${C.ink}"/>
  <g transform="translate(76,72) scale(5.625)">
    ${symbolInner('dark')}
  </g>
</svg>
`;
fs.writeFileSync(path.join(BRAND, 'tiebreakr-app-icon.svg'), appIconFullBleedSvg);

// Rounded tile version for standard web/desktop icons (192x192, 512x512 "any")
const appIconAnySvg = `<svg width="512" height="512" viewBox="0 0 512 512" fill="none" xmlns="http://www.w3.org/2000/svg">
  <rect width="512" height="512" rx="112" fill="${C.ink}"/>
  <g transform="translate(76,72) scale(5.625)">
    ${symbolInner('dark')}
  </g>
</svg>
`;
fs.writeFileSync(path.join(BRAND, 'tiebreakr-app-icon-rounded.svg'), appIconAnySvg);

// Maskable icon (512x512 full-bleed with symbol comfortably inside central 66% safe zone -> 17% padding each side)
const appIconMaskableSvg = `<svg width="512" height="512" viewBox="0 0 512 512" fill="none" xmlns="http://www.w3.org/2000/svg">
  <rect width="512" height="512" fill="${C.ink}"/>
  <g transform="translate(106,102) scale(4.6875)">
    ${symbolInner('dark')}
  </g>
</svg>
`;
fs.writeFileSync(path.join(BRAND, 'tiebreakr-app-icon-maskable.svg'), appIconMaskableSvg);

// 7: Social Sharing Card (1200x630 SVG -> PNG)
const ogImageSvg = `<svg width="1200" height="630" viewBox="0 0 1200 630" fill="none" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <radialGradient id="violetGlow" cx="0%" cy="0%" r="65%">
      <stop offset="0%" stop-color="${C.violet}" stop-opacity="0.32"/>
      <stop offset="100%" stop-color="${C.ink}" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="coralGlow" cx="100%" cy="100%" r="60%">
      <stop offset="0%" stop-color="${C.coral}" stop-opacity="0.28"/>
      <stop offset="100%" stop-color="${C.ink}" stop-opacity="0"/>
    </radialGradient>
  </defs>

  <!-- Base Dark Ink Canvas -->
  <rect width="1200" height="630" fill="${C.ink}"/>
  <rect width="1200" height="630" fill="url(#violetGlow)"/>
  <rect width="1200" height="630" fill="url(#coralGlow)"/>

  <!-- Subtle architectural corner frame -->
  <rect x="36" y="36" width="1128" height="558" rx="32" fill="none" stroke="${C.offWhite}" stroke-opacity="0.1" stroke-width="1.5"/>

  <!-- Left Column: Brand Mark + Title + Tagline + Frameworks -->
  <g transform="translate(88,118) scale(1.75)">
    ${symbolInner('dark')}
  </g>

  <text x="88" y="318" fill="${C.offWhite}" font-family="'Noto Sans', 'DejaVu Sans', sans-serif" font-weight="700" font-size="78" letter-spacing="-2.5">Tiebreakr</text>
  <text x="90" y="376" fill="${C.offWhite}" fill-opacity="0.82" font-family="'Noto Sans', 'DejaVu Sans', sans-serif" font-weight="500" font-size="31">Your AI second opinion</text>

  <!-- Subtle divider bar -->
  <rect x="90" y="420" width="92" height="5" rx="2.5" fill="${C.coral}"/>

  <!-- Framework descriptors -->
  <text x="90" y="476" fill="${C.offWhite}" fill-opacity="0.92" font-family="'Noto Sans', 'DejaVu Sans', sans-serif" font-weight="600" font-size="22">Pros &amp; Cons   ·   Comparison Table   ·   SWOT</text>
  <text x="90" y="514" fill="${C.offWhite}" fill-opacity="0.64" font-family="'Noto Sans', 'DejaVu Sans', sans-serif" font-weight="400" font-size="19">Clear, structured weighing for tough everyday decisions.</text>

  <!-- Right Column: Stylized Decision Weighing Card -->
  <rect x="698" y="102" width="414" height="426" rx="28" fill="#27233B" stroke="${C.offWhite}" stroke-opacity="0.14" stroke-width="1.5"/>

  <!-- Card Header -->
  <text x="734" y="152" fill="${C.offWhite}" fill-opacity="0.62" font-family="'Noto Sans', 'DejaVu Sans', sans-serif" font-weight="600" font-size="15" letter-spacing="1.4">WEIGHING OPTIONS</text>
  <text x="734" y="190" fill="${C.offWhite}" font-family="'Noto Sans', 'DejaVu Sans', sans-serif" font-weight="700" font-size="24">Stay remote or relocate?</text>

  <!-- Mini visual beam divider inside card -->
  <g transform="translate(866,214) scale(1.18)">
    ${symbolInner('dark')}
  </g>

  <!-- Pro row (Circle + Plus — never color alone) -->
  <rect x="732" y="308" width="346" height="56" rx="14" fill="${C.ink}" fill-opacity="0.65" stroke="${C.violet}" stroke-opacity="0.5" stroke-width="1.5"/>
  <circle cx="762" cy="336" r="12" fill="none" stroke="${C.offWhite}" stroke-width="2.2"/>
  <path d="M762 330.5V341.5M756.5 336H767.5" stroke="${C.offWhite}" stroke-width="2.2" stroke-linecap="round"/>
  <text x="788" y="342" fill="${C.offWhite}" font-family="'Noto Sans', 'DejaVu Sans', sans-serif" font-weight="600" font-size="17">PRO · Lower monthly cost</text>

  <!-- Con row (Rounded Square + Minus — distinct shape & symbol) -->
  <rect x="732" y="378" width="346" height="56" rx="14" fill="${C.ink}" fill-opacity="0.65" stroke="${C.offWhite}" stroke-opacity="0.16" stroke-width="1.5"/>
  <rect x="750" y="394" width="24" height="24" rx="6" fill="none" stroke="${C.offWhite}" stroke-opacity="0.82" stroke-width="2.2"/>
  <path d="M756.5 406H767.5" stroke="${C.offWhite}" stroke-opacity="0.82" stroke-width="2.2" stroke-linecap="round"/>
  <text x="788" y="412" fill="${C.offWhite}" fill-opacity="0.85" font-family="'Noto Sans', 'DejaVu Sans', sans-serif" font-weight="600" font-size="17">CON · Slower team ramp-up</text>

  <!-- Coral Winning Verdict Bar (Ink text on Coral = 6.1:1 WCAG AA) -->
  <rect x="732" y="452" width="346" height="48" rx="14" fill="${C.coral}"/>
  <text x="905" y="482" text-anchor="middle" fill="${C.ink}" font-family="'Noto Sans', 'DejaVu Sans', sans-serif" font-weight="700" font-size="17">Relocate leads · +14 weighted edge</text>
</svg>
`;
fs.writeFileSync(path.join(BRAND, 'tiebreakr-og-image.svg'), ogImageSvg);

// 8: All 11 Consistent Line-Style UI Icons (standalone SVG files)
const uiIconPaths = {
  pros: `<circle cx="12" cy="12" r="9"/><path d="M12 8.25V15.75"/><path d="M8.25 12H15.75"/>`,
  cons: `<rect x="3.5" y="3.5" width="17" height="17" rx="4.5"/><path d="M8.25 12H15.75"/>`,
  'comparison-table': `<rect x="3" y="4" width="18" height="16" rx="3"/><path d="M3 9.5H21"/><path d="M10.5 9.5V20"/><path d="M15.75 9.5V20"/><path d="M6.25 14.75H7.75"/>`,
  strengths: `<path d="M12 3.25L19 6.25V11.5C19 15.95 16.05 19.35 12 20.75C7.95 19.35 5 15.95 5 11.5V6.25L12 3.25Z"/><path d="M9.25 12.75L12 10L14.75 12.75"/>`,
  weaknesses: `<circle cx="12" cy="12" r="8.75" stroke-dasharray="3.5 3"/><path d="M9.25 10.75L12 13.5L14.75 10.75"/>`,
  opportunities: `<path d="M5 17.5L10.25 12.25L13.5 15.5L19.5 8.5"/><path d="M14.75 8.5H19.5V13.25"/><path d="M4.5 20H19.5"/>`,
  threats: `<path d="M10.45 4.65L3.65 16.75C2.95 17.98 3.84 19.5 5.25 19.5H18.75C20.16 19.5 21.05 17.98 20.35 16.75L13.55 4.65C12.85 3.4 11.15 3.4 10.45 4.65Z"/><path d="M12 9.5V13.25"/><circle cx="12" cy="16.25" r="0.65" fill="currentColor" stroke="none"/>`,
  'new-decision': `<path d="M14 4H7.5C5.57 4 4 5.57 4 7.5V16.5C4 18.43 5.57 20 7.5 20H16.5C18.43 20 20 18.43 20 16.5V11"/><path d="M18 3.5V8.5"/><path d="M15.5 6H20.5"/><path d="M8 13.75L15 11.75"/><path d="M11.5 13V16.5"/>`,
  history: `<path d="M4.25 12A7.75 7.75 0 1 0 6.5 6.5L4 8.75"/><path d="M4 4.75V8.75H8"/><path d="M12 8.25V12L14.75 13.75"/>`,
  share: `<path d="M12 14.5V4"/><path d="M8.5 7.5L12 4L15.5 7.5"/><path d="M5 13.5V17.5C5 18.88 6.12 20 7.5 20H16.5C17.88 20 19 18.88 19 17.5V13.5"/>`,
  delete: `<path d="M4.5 7H19.5"/><path d="M9.25 7V5.25C9.25 4.42 9.92 3.75 10.75 3.75H13.25C14.08 3.75 14.75 4.42 14.75 5.25V7"/><path d="M6.5 7L7.35 17.75C7.46 19.02 8.52 20 9.8 20H14.2C15.48 20 16.54 19.02 16.65 17.75L17.5 7"/><path d="M10.25 11V16"/><path d="M13.75 11V16"/>`,
};

for (const [name, inner] of Object.entries(uiIconPaths)) {
  const svg = `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="${C.ink}" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" xmlns="http://www.w3.org/2000/svg">
  ${inner}
</svg>
`;
  fs.writeFileSync(path.join(ICONS_SVG, `${name}.svg`), svg);
}

// 9: Standalone Animated Loader SVG
const loaderSvg = `<svg width="72" height="72" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" role="status" aria-label="Weighing options">
  <style>
    @keyframes tiebreakrRockSettle {
      0% { transform: rotate(0deg); }
      18% { transform: rotate(-10deg); }
      38% { transform: rotate(15deg); }
      54% { transform: rotate(6.5deg); }
      67% { transform: rotate(12deg); }
      76%, 90% { transform: rotate(11deg); }
      100% { transform: rotate(0deg); }
    }
    .beam { transform-origin: 32px 33px; animation: tiebreakrRockSettle 2.8s cubic-bezier(0.45, 0.05, 0.55, 0.95) infinite; }
    @media (prefers-reduced-motion: reduce) { .beam { animation: none; transform: rotate(11deg); } }
  </style>
  <path d="M32 37.5L43 55C44.1 56.8 42.8 59 40.7 59H23.3C21.2 59 19.9 56.8 21 55L32 37.5Z" fill="${C.ink}"/>
  <g class="beam">
    <rect x="6" y="29.25" width="52" height="7.5" rx="3.75" fill="${C.ink}"/>
    <circle cx="14.5" cy="20.25" r="6.5" fill="${C.violet}"/>
    <circle cx="49" cy="18.25" r="8.5" fill="${C.coral}"/>
  </g>
</svg>
`;
fs.writeFileSync(path.join(BRAND, 'tiebreakr-loader.svg'), loaderSvg);

// 10: Standalone Empty-State Illustration SVG
const emptyStateSvg = `<svg width="260" height="176" viewBox="0 0 260 176" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Level balance beam waiting for a first decision">
  <ellipse cx="130" cy="146" rx="92" ry="12" fill="#F1EFE9"/>
  <line x1="130" y1="24" x2="130" y2="82" stroke="${C.ink}" stroke-opacity="0.16" stroke-width="1.5" stroke-dasharray="3 4" stroke-linecap="round"/>
  <circle cx="130" cy="22" r="3" fill="${C.ink}" fill-opacity="0.16"/>
  <rect x="26" y="42" width="54" height="22" rx="11" fill="${C.ink}" fill-opacity="0.06"/>
  <rect x="180" y="42" width="54" height="22" rx="11" fill="${C.ink}" fill-opacity="0.06"/>
  <circle cx="72" cy="74" r="17" fill="${C.violet}" fill-opacity="0.1" stroke="${C.violet}" stroke-width="2.2" stroke-dasharray="5 4"/>
  <path d="M72 68.5V79.5M66.5 74H77.5" stroke="${C.violet}" stroke-width="2.2" stroke-linecap="round"/>
  <rect x="171" y="57" width="34" height="34" rx="12" fill="${C.coral}" fill-opacity="0.12" stroke="${C.coral}" stroke-width="2.2" stroke-dasharray="5 4"/>
  <path d="M188 68.5V79.5M182.5 74H193.5" stroke="${C.coral}" stroke-width="2.2" stroke-linecap="round"/>
  <rect x="52" y="100" width="156" height="12" rx="6" fill="${C.ink}"/>
  <circle cx="130" cy="106" r="2.5" fill="${C.offWhite}"/>
  <path d="M130 115L148 143.5C149.4 145.7 147.8 148.5 145.2 148.5H114.8C112.2 148.5 110.6 145.7 112 143.5L130 115Z" fill="${C.ink}"/>
  <line x1="88" y1="148.5" x2="172" y2="148.5" stroke="${C.ink}" stroke-width="3" stroke-linecap="round"/>
</svg>
`;
fs.writeFileSync(path.join(BRAND, 'tiebreakr-empty-state.svg'), emptyStateSvg);

// Web App Manifest
const manifest = {
  id: '/',
  name: 'Tiebreakr — Your AI second opinion',
  short_name: 'Tiebreakr',
  description:
    'Weigh tough decisions with clarity using AI-assisted pros and cons lists, comparison tables, and SWOT analyses.',
  start_url: '/',
  scope: '/',
  display: 'standalone',
  background_color: C.offWhite,
  theme_color: C.ink,
  icons: [
    {
      src: '/icons/icon-192x192.png',
      sizes: '192x192',
      type: 'image/png',
      purpose: 'any',
    },
    {
      src: '/icons/icon-512x512.png',
      sizes: '512x512',
      type: 'image/png',
      purpose: 'any',
    },
    {
      src: '/icons/icon-maskable-512x512.png',
      sizes: '512x512',
      type: 'image/png',
      purpose: 'maskable',
    },
  ],
};
fs.writeFileSync(
  path.join(PUBLIC, 'manifest.webmanifest'),
  JSON.stringify(manifest, null, 2) + '\n'
);

// Rasterize PNGs cleanly using @resvg/resvg-js
const { Resvg } = await import('@resvg/resvg-js');

function renderPng(svgPath, pngPath, width, height) {
  const svgData = fs.readFileSync(svgPath, 'utf8');
  const resvg = new Resvg(svgData, {
    fitTo: {
      mode: 'width',
      value: width,
    },
    font: {
      loadSystemFonts: true,
      defaultFontFamily: 'Noto Sans',
    },
  });
  const rendered = resvg.render();
  const pngBuffer = rendered.asPng();
  fs.writeFileSync(pngPath, pngBuffer);
  if (rendered.width !== width || rendered.height !== height) {
    console.warn(`Dimension check for ${pngPath}: got ${rendered.width}x${rendered.height}, expected ${width}x${height}`);
  }
}

renderPng(path.join(PUBLIC, 'favicon.svg'), path.join(PUBLIC, 'favicon-32x32.png'), 32, 32);
renderPng(path.join(BRAND, 'tiebreakr-app-icon.svg'), path.join(ICONS_PNG, 'apple-touch-icon.png'), 180, 180);
renderPng(path.join(BRAND, 'tiebreakr-app-icon-rounded.svg'), path.join(ICONS_PNG, 'icon-192x192.png'), 192, 192);
renderPng(path.join(BRAND, 'tiebreakr-app-icon-rounded.svg'), path.join(ICONS_PNG, 'icon-512x512.png'), 512, 512);
renderPng(path.join(BRAND, 'tiebreakr-app-icon-maskable.svg'), path.join(ICONS_PNG, 'icon-maskable-512x512.png'), 512, 512);
renderPng(path.join(BRAND, 'tiebreakr-og-image.svg'), path.join(PUBLIC, 'og-image.png'), 1200, 630);

console.log('Generated all Tiebreakr SVG & PNG brand assets successfully.');
