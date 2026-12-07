# HuntFlow design system

HuntFlow follows Vercel's Geist design language: an achromatic interface,
Geist Sans and Geist Mono, shadow-as-border surfaces, whisper-level
elevation, generous whitespace and short, compositor-only motion. Colour is
kept for meaning (status, severity, charts).

Read this before adding or restyling UI. The tokens live in
`tailwind.tokens.js` (colour scales) and `src/app.css` (semantic variables,
shared classes, motion).

## Principles

1. **Achromatic chrome.** `#171717` on white in light mode, `#EDEDED` on
   black in dark mode. The default accent (`mono`) is that same black or
   white. Other accents are an Appearance setting.
2. **Shadow as border.** Surfaces get a 1px zero-blur ring
   (`var(--hf-ring)`), not a CSS `border`. Elevation is layered on top of the
   ring and stays under 0.1 opacity in light mode.
3. **Three weights.** 400 to read, 500 to interact, 600 to announce.
   `font-bold` and heavier collapse to 600 in the Tailwind config.
4. **Tight headings, relaxed body.** Tracking tightens with size: −0.05em
   at display sizes, −0.04em at 24–32px, −0.02em at 16–20px, normal at 14px.
5. **Colour carries meaning only.** Status, severity, charts and the
   landing page's workflow steps. Never decorative.
6. **Motion is feedback.** `transform` and `opacity` only, under 200ms for
   interaction feedback, `prefers-reduced-motion` respected everywhere.

## Colour

| Token | Light | Dark | Use |
| --- | --- | --- | --- |
| `--hf-window` | `#FAFAFA` | `#000000` | Page background, sidebar |
| `--hf-surface` | `#FFFFFF` | `#0A0A0A` | Cards, inputs, menus, dialogs |
| `--hf-surface-hover` | `#F7F7F7` | `#111111` | Hover on surfaces |
| `--foreground` | `#171717` | `#EDEDED` | Primary text |
| `text-zinc-500` | `#666666` | `#8F8F8F` | Secondary text |
| `text-zinc-600` | `#8F8F8F` | `#737373` | Placeholder, tertiary |
| `--hf-fill` | black 5% | white 6% | Quiet fills (chips, skeletons, hover) |
| `--hf-hairline` | black 8% | white 10% | Dividers |
| `--hf-ring` | 1px black 8% | 1px white 12% | Shadow border |

The `zinc`/`slate`/`neutral` Tailwind scales resolve to Geist grays for the
current appearance (see `tailwind.tokens.js`), so `text-zinc-100` is primary
text in both modes. Hues (`red`, `orange`, `amber`, `green`, `blue`, `teal`,
`purple`, `pink`) are Geist colours; the 50–400 shades are darkened in light
mode so tinted labels stay readable.

Text tints for callouts: `--hf-text-red`, `--hf-text-amber`,
`--hf-text-green`, `--hf-text-blue`.

Focus rings use `--ring`: Geist blue with the mono accent, otherwise the
accent itself.

### Charts

Use `chartTheme()` and `chartScales()` from `src/lib/utils/chartTheme.ts`.
The categorical palette (blue, orange, teal, yellow, pink, green, purple,
red) was checked with the dataviz validator in both modes. Assign slots in
fixed order by entity, never by rank, and never cycle past eight. Severity
charts use the reserved severity colours. Charts redraw when the appearance
changes (`onAppearanceChange`).

## Typography

- **Sans:** Geist (`@fontsource-variable/geist`), self-hosted so it works
  offline. Ligatures on.
- **Mono:** Geist Mono, for code, hosts, payloads and uppercase technical
  labels (`.hf-eyebrow`, `.op-kicker`: 11–12px, 500, uppercase, 0.02em).

| Role | Size | Weight | Tracking |
| --- | --- | --- | --- |
| Display (landing) | 48–76px | 600 | −0.05em |
| Page title (`.hf-title`) | 28–32px | 600 | −0.04em |
| Section heading | 20px | 600 | −0.02em |
| Card title (`.hf-section-title`) | 16px | 600 | −0.02em |
| Body / row title | 14px | 400–500 | 0 |
| Secondary / meta | 12–13px | 400 | 0 |
| Metric numeral | 32px | 600 | −0.04em, tabular |

## Radius

6px controls (`rounded-md`), 8px rows and small panels (`rounded-lg`),
12px cards, menus and dialogs (`rounded-xl`), full pills for badges and
filter chips only. Primary actions are never pills.

## Elevation

| Level | Token | Use |
| --- | --- | --- |
| Ring | `--hf-ring` | Inputs, secondary buttons, chips |
| Small | `--hf-shadow-sm` | Cards |
| Menu | `--hf-shadow-menu` | Popovers, menus, toasts |
| Modal | `--hf-shadow-modal` | Dialogs, sheets, the command palette |

## Components (shared classes in `app.css`)

- **Layout:** `.hf-page`, `.hf-page-inner` (1360px reading width,
  32–40px between sections), `.hf-page-header`, `.hf-title`,
  `.hf-description`.
- **Containers:** `.hf-card`, `.hf-card-muted`, `.hf-list` +
  `.hf-list-row`, `.hf-stat-tile`, `.hf-interactive` (hover ring).
- **Buttons:** `.hf-button-primary` (flat fill), `.hf-button-secondary`
  (surface + ring), `.hf-button-tinted`, `.hf-button-ghost`,
  `.hf-button-danger` (solid red), `.hf-icon-button`. 36px tall; Geist
  sizes in `ui/Button.svelte` are 32 / 40 / 48px.
- **Fields:** `.hf-input`, `.hf-select`, `.hf-field` (icon + input as one
  control). Focus is a dark ring plus a soft 4px halo; `aria-invalid="true"`
  turns it red.
- **Selection:** `.hf-chip` / `.hf-chip-active` (filters),
  `.hf-segmented` / `.hf-segment` (switch between views), `.hf-switch`
  (toggle), `.hf-badge` and `StatusBadge` / `SeverityBadge`.
- **Overlays:** `.hf-overlay` (dim backdrop), `.hf-dialog` (+ `.hf-sheet`
  to rise from the bottom on phones), `.hf-popover`, `.hf-menu-item`.
- **Feedback:** `.hf-skeleton` (shimmer), `ui/Toast.svelte`.
- **Marketing:** `.hf-rails` + `.hf-rail-section` (hairline column with
  crosses), `.hf-grid-bg`, `.hf-hero-wash`, `.hf-hero-in`, and the
  `use:reveal` action (`src/lib/actions/reveal.ts`).

## App shell

- Sidebar: flush to the left edge on the window colour, hairline on the
  right. One highlight slides to the active item. Collapses to a 60px rail.
- Top bar: 56px, frosted (`.hf-toolbar-material`), hairline below.
- Phones: a frosted tab bar flush to the bottom edge with a short bar over
  the active tab; the sidebar becomes a drawer.
- Settings → Reduce transparency makes the top bar and tab bar solid.

## Motion

| What | How |
| --- | --- |
| Route change | View Transitions API: the page area cross-fades (100ms out, 200ms in) while the sidebar, top bar and tab bar stay put. Names are set only during the transition (`html.hf-vt`). |
| Page entrance | Top-level blocks of `.hf-page-inner` rise 6px in turn (320ms, 30ms apart). |
| Dialogs | Scale from 0.96 (200ms); phones slide up as a sheet (320ms). |
| Menus | Pop from 0.97 at their anchor (160ms); fade out in 100ms. |
| Press | Buttons scale to 0.98, icon buttons to 0.94 (120ms). |
| Landing | Hero children rise in turn; sections reveal on scroll. |

Easing: `--hf-ease-out` `cubic-bezier(0.16, 1, 0.3, 1)` for entrances
(Tailwind `ease-out`). Entrance animations use `animation-fill-mode:
backwards`: a transform kept after the animation would make each block a
stacking context and trap its menus underneath the next block.

## Accessibility

- Visible focus everywhere (`:focus-visible`, 2px ring, 2px offset).
- Icon-only buttons carry `aria-label`.
- 44px touch targets on coarse pointers.
- `scroll-padding` keeps focused and anchored content clear of the fixed
  bars.
- Text contrast ≥ 4.5:1; filled buttons use `--primary-foreground`, chosen
  per accent.
