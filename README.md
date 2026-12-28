<div align="center">
  <img src="public/og-image.png" alt="Tiebreakr — Your AI second opinion" width="100%" />

  <h1>Tiebreakr</h1>
  <p><strong>Your AI second opinion</strong> — turning tough choices into clear pros and cons, weighted comparison tables, and SWOT analyses in seconds.</p>
</div>

---

## The Problem

Important everyday decisions—switching jobs, moving cities, buying a car, choosing a tech stack—rarely fall neatly into a single mental checklist. Most people get stuck bouncing between three frustrating extremes:

- **Analysis paralysis**: Mental loops that replay the same two worries without clarifying what actually tips the balance.
- **Unstructured AI chat walls**: Asking a generic chatbot produces long paragraphs that are hard to compare side by side, impossible to re-weight, and easy to forget.
- **Hidden bias**: Overweighting whichever factor you thought of last while overlooking blind spots or external risks.

## How Tiebreakr Helps

Describe any dilemma in plain language (with optional specific options and constraints), and Tiebreakr generates a single structured decision workspace you can actively adjust until the right call is clear:

- **Interactive Pros & Cons**: Check or uncheck points, adjust importance weights (`1–5`) inline, add your own points, or ask AI for **More ideas**—watching the net tally and balance bar update live.
- **Weighted Comparison Table**: Compare every option side by side across key criteria, adjust criterion weights (`1×–5×`), override any score (`1–5`), sort by weight, or add custom AI-scored criteria.
- **2×2 SWOT Analysis**: Inspect **Strengths**, **Weaknesses**, **Opportunities**, and **Threats** for each option, filter to **High impact only**, and append your own strategic factors.
- **What-If Scenarios**: Test a new twist (*"What if my budget increases by 20%?"*) to re-evaluate all three frameworks together.
- **Decision Guidance & Sharing**: Review conditional *"How to decide"* guidance, log your final pick, and copy a clean Markdown decision brief with one tap.
- **Mobile-First PWA**: Installable directly to iPhone or Android home screens with offline caching for saved decisions, light & dark themes, and a frosted liquid-glass floating mobile navigation pill.
- **Private by Default**: Your saved decision history stays in your browser's `localStorage`—no account required.

---

## Screenshots

### New Decision Composer (Light Mode)
![Tiebreakr Decision Composer](docs/screenshots/composer-desktop.png)

### Interactive Pros & Cons Workspace
![Tiebreakr Pros and Cons](docs/screenshots/pros-cons-desktop.png)

### Weighted Comparison Table
![Tiebreakr Comparison Table](docs/screenshots/comparison-table-desktop.png)

### 2×2 SWOT Analysis (Dark Mode)
![Tiebreakr SWOT Analysis in Dark Mode](docs/screenshots/swot-dark-desktop.png)

### Mobile Experience & Liquid-Glass Pill Navigation
<p align="center">
  <img src="docs/screenshots/mobile-liquid-glass.png" alt="Tiebreakr Mobile View with Liquid-Glass Floating Pill Navigation" width="340" />
</p>

---

## Tech Stack

| Layer | Technology |
| :--- | :--- |
| **Frontend** | React 19, TypeScript, Tailwind CSS v4, Lucide Icons |
| **Build & PWA** | Vite 8, `vite-plugin-pwa` (Workbox service worker & Web App Manifest) |
| **Backend** | Node.js, Express (`server.ts`), TypeScript (`tsx`) |
| **AI Integration** | `@google/genai` SDK (server-side proxy routes so API keys never touch the browser) |
| **Storage** | Browser `localStorage` (`tiebreakr_decisions_v1`, `tiebreakr_theme_v1`) |
| **Typography** | Sora (display), Plus Jakarta Sans (body), IBM Plex Mono (tabular scores) |

---

## Project Structure

```text
tiebreakr/
├── index.html                        # App shell, fonts, favicons, OpenGraph & Schema.org meta
├── server.ts                         # Express API server + Vite dev middleware / static prod serving
├── vite.config.ts                    # Vite + Tailwind v4 + VitePWA Workbox configuration
├── metadata.json                     # App metadata & capabilities
├── package.json                      # Dependencies & npm scripts
├── .env.example                      # Required environment variable template
├── server/
│   └── gemini.ts                     # Gemini prompt orchestration, structured JSON schemas & retry logic
├── src/
│   ├── main.tsx                      # React entry point & PWA service worker registration
│   ├── App.tsx                       # Root app state, 3-tab nav (New / Compare / History) & liquid-glass mobile pill
│   ├── index.css                     # Tailwind v4 entry, font tokens & dark mode variant
│   ├── brand/
│   │   ├── TiebreakrBrand.tsx        # Horizontal, stacked, and standalone SVG logo marks
│   │   ├── TiebreakrIcons.tsx        # 11 custom consistent line-style UI icons
│   │   ├── TiebreakrLoader.tsx       # Animated balance-beam rock-and-settle loader
│   │   └── TiebreakrEmptyState.tsx   # Level balance-beam empty-state illustration
│   ├── components/
│   │   ├── DecisionComposer.tsx      # Single-focus prompt composer + collapsible options/constraints + examples
│   │   ├── DecisionWorkspace.tsx     # Decision header, verdict summary, view switcher, guidance & What-If sheet
│   │   ├── ProsConsView.tsx          # Weighted Pros & Cons cards with live balance bar & inline steppers
│   │   ├── ComparisonTableView.tsx   # Responsive weighted scoring matrix (cards on mobile, table on desktop)
│   │   ├── SwotView.tsx              # 2×2 SWOT grid with option tabs & high-impact filter
│   │   ├── SavedView.tsx             # Local decision history, search & Brand Kit access
│   │   ├── AnalysisSkeleton.tsx      # Branded loading state during AI generation
│   │   ├── BottomSheet.tsx           # Accessible mobile-friendly modal/sheet component
│   │   ├── PWAInstallButton.tsx      # Native Chromium install button + guided iOS Safari Add-to-Home-Screen sheet
│   │   ├── OfflineIndicator.tsx      # Non-intrusive offline connectivity notice
│   │   └── BrandSystemPreview.tsx    # Interactive showcase & download hub for all brand assets
│   ├── hooks/
│   │   ├── usePWAInstall.ts          # beforeinstallprompt, standalone & iOS detection hook
│   │   └── useOnlineStatus.ts        # Online/offline network state hook
│   ├── services/
│   │   └── api.ts                    # Typed client wrappers for /api/decisions/*
│   ├── types/
│   │   └── decision.ts               # Shared TypeScript interfaces for requests & decision records
│   └── utils/
│       ├── scoring.ts                # Live weighted tally math & Markdown brief exporter
│       └── storage.ts                # localStorage persistence & starter decision examples
├── public/
│   ├── favicon.svg / favicon-32x32.png / favicon.ico
│   ├── og-image.png                  # 1200×630 social sharing card
│   ├── icons/                        # 180×180 Apple Touch, 192×192, 512×512 & 512×512 maskable PNG icons
│   └── brand/                        # Downloadable SVGs (logos, icons, loader, empty state)
├── scripts/
│   └── generate-brand-assets.mjs     # Regenerates all SVG & raster PNG brand assets via @resvg/resvg-js
└── docs/
    └── screenshots/                  # README desktop & mobile screenshots
```

---

## Getting Started

### Prerequisites

- **Node.js** `20+`
- A **Gemini API key** from [Google AI Studio](https://aistudio.google.com/)

### 1. Clone & Install

```bash
git clone <your-repository-url>
cd tiebreakr
npm install
```

### 2. Configure Environment Variables

Copy `.env.example` to `.env` and add your Gemini API key:

```bash
cp .env.example .env
```

```env
GEMINI_API_KEY="your-gemini-api-key"
APP_URL="http://localhost:3000"
```

> **Security note:** `GEMINI_API_KEY` is only ever read on the server inside `server/gemini.ts` and is never exposed to the client bundle.

### 3. Run Locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### 4. Type-Check & Production Build

```bash
# TypeScript check
npm run lint

# Build client bundle + PWA service worker into dist/
npm run build

# Start production Express server on port 3000
NODE_ENV=production npm start
```

### Regenerating Brand Assets (Optional)

If you customize any logo geometry or brand colors in `scripts/generate-brand-assets.mjs`, regenerate all SVGs, favicons, app icons, and the social card with:

```bash
node scripts/generate-brand-assets.mjs
```

---

## API Endpoints

All AI calls run through Express endpoints in `server.ts`:

| Method | Endpoint | Purpose |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Health check returning `{ "status": "ok" }` |
| `POST` | `/api/decisions/analyze` | Generates (or re-evaluates via `refinement`) a full Pros & Cons, Comparison Table, SWOT, and Guidance payload |
| `POST` | `/api/decisions/expand-points` | Generates 2 additional non-duplicate Pros or Cons for a chosen option |
| `POST` | `/api/decisions/evaluate-criterion` | Scores all options (`1–5` + assessment) on a user-supplied custom criterion |

---

## Installing on Mobile (PWA)

Tiebreakr is configured as a full Progressive Web App with offline caching for the app shell, fonts, and locally saved decisions:

- **Android (Chrome / Edge):** Tap the **Install** button in the top bar (or open browser menu **⋮ → Install app**).
- **iPhone / iPad (Safari):** Tap **Install** in the top bar for a guided prompt, or tap **Share → Add to Home Screen → Add**.

> **Offline behavior:** Previously saved decisions remain readable and editable offline. Creating new AI analyses or running what-if scenarios requires an active internet connection.

---

## Brand & Accessibility

Tiebreakr uses a high-contrast 4-color palette built to meet **WCAG AA** or higher across light and dark modes, and never relies on color alone to distinguish Pros from Cons (pairing circle `+` / `"Pros"` / `"+"` against rounded-square `−` / `"Cons"` / `"−"`):

| Token | Hex | Role |
| :--- | :--- | :--- |
| **Ink** | `#1E1B2E` | Primary text & dark-mode canvas |
| **Off-white** | `#FAF9F6` | Light-mode canvas & dark-mode foreground text |
| **Violet** | `#6C4DF6` | Primary actions, active tabs & pro emphasis |
| **Coral** | `#FF6B5E` | Winning-side highlight & chosen verdict accent |

You can preview and download every logo variant, icon, loader, and empty-state asset directly inside the app via **History → Brand kit**.
