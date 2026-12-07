/**
 * HuntFlow design tokens — Geist (Vercel) flavoured.
 *
 * Every colour utility in the app resolves to a CSS custom property so a
 * single class (e.g. `text-zinc-500`, `bg-red-500/10`) renders correctly in
 * both light and dark appearance. The values below are generated into CSS
 * variables by the Tailwind plugin in `tailwind.config.js`.
 *
 * The chrome is achromatic: near-black `#171717` on white in light mode,
 * `#EDEDED` on black in dark mode, with Geist's neutral gray ramp in
 * between. Colour is functional only (status, severity, charts).
 *
 * Gray scales are split by role:
 *   - text   → label hierarchy (primary → placeholder)
 *   - bg     → fills and backgrounds
 *   - border → separators and control strokes
 *
 * The app was originally authored dark-first with Tailwind's zinc scale
 * (`text-zinc-100` = bright, `bg-zinc-950` = deep). The dark scales keep that
 * meaning; the light scales invert it so those same classes read correctly
 * in light mode without touching every component.
 */

/** @typedef {Record<string, string>} Scale */

const SHADES = ['50', '100', '200', '300', '400', '500', '600', '700', '750', '800', '850', '900', '950'];

/** Label colours (Geist gray-1000 → gray-700). */
export const grayText = {
  dark: {
    50: '#FFFFFF',
    100: '#EDEDED',
    200: '#D6D6D6',
    300: '#BFBFBF',
    400: '#A1A1A1',
    500: '#8F8F8F',
    600: '#737373',
    700: '#5C5C5C',
    750: '#525252',
    800: '#454545',
    850: '#3D3D3D',
    900: '#2E2E2E',
    950: '#0A0A0A'
  },
  light: {
    50: '#0A0A0A',
    100: '#171717',
    200: '#262626',
    300: '#383838',
    400: '#4D4D4D',
    500: '#666666',
    600: '#8F8F8F',
    700: '#A8A8A8',
    750: '#B5B5B5',
    800: '#C9C9C9',
    850: '#DBDBDB',
    900: '#EBEBEB',
    950: '#FFFFFF'
  }
};

/** Fills and backgrounds (Geist gray-100 → gray-1000). */
export const grayBg = {
  dark: {
    50: '#FAFAFA',
    100: '#EDEDED',
    200: '#D6D6D6',
    300: '#BFBFBF',
    400: '#A1A1A1',
    500: '#8F8F8F',
    600: '#5C5C5C',
    700: '#454545',
    750: '#3D3D3D',
    800: '#333333',
    850: '#292929',
    900: '#1F1F1F',
    950: '#141414'
  },
  light: {
    50: '#171717',
    100: '#262626',
    200: '#383838',
    300: '#4D4D4D',
    400: '#666666',
    500: '#8F8F8F',
    600: '#A8A8A8',
    700: '#C9C9C9',
    750: '#D9D9D9',
    800: '#E5E5E5',
    850: '#EBEBEB',
    900: '#F2F2F2',
    950: '#FAFAFA'
  }
};

/** Separators and control strokes. */
export const grayBorder = {
  dark: {
    50: '#FAFAFA',
    100: '#D6D6D6',
    200: '#A1A1A1',
    300: '#8F8F8F',
    400: '#737373',
    500: '#5C5C5C',
    600: '#4D4D4D',
    700: '#3D3D3D',
    750: '#333333',
    800: '#2E2E2E',
    850: '#292929',
    900: '#242424',
    950: '#1A1A1A'
  },
  light: {
    50: '#171717',
    100: '#383838',
    200: '#666666',
    300: '#8F8F8F',
    400: '#A8A8A8',
    500: '#C9C9C9',
    600: '#D4D4D4',
    700: '#DEDEDE',
    750: '#E3E3E3',
    800: '#EBEBEB',
    850: '#EDEDED',
    900: '#F2F2F2',
    950: '#F7F7F7'
  }
};

/**
 * Geist system colours (light / dark appearance). `textDarken` controls how
 * far the light-appearance text shades (50–400) are pulled toward black so
 * tinted labels stay legible on white; amber needs the most help.
 */
export const systemColors = {
  red: { light: '#E5484D', dark: '#E5484D', textDarken: 0.2 },
  orange: { light: '#F76B15', dark: '#F76B15', textDarken: 0.3 },
  yellow: { light: '#FFB224', dark: '#FFB224', textDarken: 0.46 },
  green: { light: '#45A557', dark: '#46A758', textDarken: 0.3 },
  mint: { light: '#12A594', dark: '#12A594', textDarken: 0.34 },
  teal: { light: '#0D9B8A', dark: '#12A594', textDarken: 0.3 },
  cyan: { light: '#0797B9', dark: '#00A2C7', textDarken: 0.26 },
  blue: { light: '#0070F3', dark: '#0A72EF', textDarken: 0.08 },
  indigo: { light: '#5B5BD6', dark: '#6E6ADE', textDarken: 0.06 },
  purple: { light: '#8E4EC6', dark: '#9A5CD0', textDarken: 0.1 },
  pink: { light: '#E93D82', dark: '#E93D82', textDarken: 0.18 },
  brown: { light: '#AD7F58', dark: '#AD7F58', textDarken: 0.14 }
};

/** Map Tailwind hue names used throughout the codebase onto system colours. */
export const hueAliases = {
  red: 'red',
  rose: 'pink',
  pink: 'pink',
  fuchsia: 'purple',
  purple: 'purple',
  violet: 'indigo',
  indigo: 'indigo',
  blue: 'blue',
  sky: 'cyan',
  cyan: 'cyan',
  teal: 'teal',
  emerald: 'green',
  green: 'green',
  lime: 'green',
  yellow: 'yellow',
  amber: 'orange',
  orange: 'orange'
};

/**
 * Accent colours offered in Appearance settings. `mono` is the default:
 * Geist's black-on-white (white-on-black in dark mode) primary, with the
 * Geist blue focus ring. The rest are deepened where needed so filled
 * buttons with white labels pass WCAG AA.
 *
 * `foreground` overrides the label colour on filled buttons; `ring`
 * overrides the focus-ring colour.
 */
export const accents = {
  mono: {
    light: '#171717',
    dark: '#EDEDED',
    foreground: { light: '#FFFFFF', dark: '#0A0A0A' },
    text: { light: '#171717', dark: '#EDEDED' },
    ring: { light: '#0070F3', dark: '#3291FF' }
  },
  // Each value keeps ≥ 4.5:1 contrast against white button labels (WCAG AA).
  crimson: { light: '#D70F3C', dark: '#E0244A' },
  blue: { light: '#0062D1', dark: '#0070F3' },
  indigo: { light: '#5151CD', dark: '#5B5BD6' },
  purple: { light: '#8445BC', dark: '#8E4EC6' },
  orange: { light: '#B35F00', dark: '#B35F00' },
  teal: { light: '#007A6E', dark: '#00796D' },
  graphite: { light: '#5C5C5C', dark: '#6B6B6B' }
};

// ─── colour maths ──────────────────────────────────────────────────────────

function hexToRgb(hex) {
  const value = hex.replace('#', '');
  return [0, 2, 4].map((i) => parseInt(value.slice(i, i + 2), 16));
}

function mix(hexA, hexB, weightB) {
  const a = hexToRgb(hexA);
  const b = hexToRgb(hexB);
  const out = a.map((channel, i) => Math.round(channel * (1 - weightB) + b[i] * weightB));
  return `#${out.map((c) => c.toString(16).padStart(2, '0')).join('')}`;
}

/** Hex → "H S% L%" triple for `hsl(var(--x) / <alpha-value>)`. */
export function hexToHslTriple(hex) {
  const [r, g, b] = hexToRgb(hex).map((c) => c / 255);
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  let h = 0;
  let s = 0;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r:
        h = (g - b) / d + (g < b ? 6 : 0);
        break;
      case g:
        h = (b - r) / d + 2;
        break;
      default:
        h = (r - g) / d + 4;
    }
    h *= 60;
  }
  return `${Math.round(h * 10) / 10} ${Math.round(s * 1000) / 10}% ${Math.round(l * 1000) / 10}%`;
}

/**
 * Build a full 50–950 scale for a system colour in one appearance.
 *
 * Dark appearance: low shades are lighter tints (legible text on dark),
 * high shades are deeper. Light appearance: the code base uses low shades
 * as "tinted label" colours, so they are darkened instead of lightened.
 */
export function buildHueScale(color, appearance) {
  const base = color[appearance];
  /** @type {Scale} */
  const scale = {};
  if (appearance === 'dark') {
    const lighten = { 50: 0.86, 100: 0.74, 200: 0.56, 300: 0.36, 400: 0.16 };
    for (const shade of ['50', '100', '200', '300', '400']) scale[shade] = mix(base, '#FFFFFF', lighten[shade]);
  } else {
    const k = color.textDarken ?? 0.2;
    const darken = { 50: k + 0.22, 100: k + 0.18, 200: k + 0.12, 300: k + 0.06, 400: k };
    for (const shade of ['50', '100', '200', '300', '400']) scale[shade] = mix(base, '#000000', Math.min(darken[shade], 0.7));
  }
  scale['500'] = base;
  const deepen = { 600: 0.1, 700: 0.22, 750: 0.28, 800: 0.36, 850: 0.44, 900: 0.52, 950: 0.66 };
  for (const shade of ['600', '700', '750', '800', '850', '900', '950']) scale[shade] = mix(base, '#000000', deepen[shade]);
  return scale;
}

/** Variable name helpers shared with the Tailwind config. */
export const varName = (group, shade) => `--hf-${group}-${shade}`;
export const colorRef = (group, shade) => `hsl(var(${varName(group, shade)}) / <alpha-value>)`;

export function scaleRefs(group) {
  return Object.fromEntries(SHADES.map((shade) => [shade, colorRef(group, shade)]));
}

/**
 * Produce `{ selector: { '--hf-…': 'h s% l%' } }` blocks for every token so
 * Tailwind's `addBase` can emit them.
 */
export function buildCssVariables() {
  const light = {};
  const dark = {};

  const put = (target, group, scale) => {
    for (const [shade, hex] of Object.entries(scale)) target[varName(group, shade)] = hexToHslTriple(hex);
  };

  put(light, 'gray-text', grayText.light);
  put(dark, 'gray-text', grayText.dark);
  put(light, 'gray-bg', grayBg.light);
  put(dark, 'gray-bg', grayBg.dark);
  put(light, 'gray-border', grayBorder.light);
  put(dark, 'gray-border', grayBorder.dark);

  for (const [name, color] of Object.entries(systemColors)) {
    put(light, name, buildHueScale(color, 'light'));
    put(dark, name, buildHueScale(color, 'dark'));
  }

  const accentBlocks = {};
  for (const [name, color] of Object.entries(accents)) {
    const lightVars = {};
    const darkVars = {};
    put(lightVars, 'accent', buildHueScale({ ...color, textDarken: 0.06 }, 'light'));
    put(darkVars, 'accent', buildHueScale(color, 'dark'));
    lightVars['--primary'] = hexToHslTriple(color.light);
    darkVars['--primary'] = hexToHslTriple(color.dark);
    lightVars['--primary-foreground'] = hexToHslTriple(color.foreground?.light ?? '#FFFFFF');
    darkVars['--primary-foreground'] = hexToHslTriple(color.foreground?.dark ?? '#FFFFFF');
    // Accent used as *text* (links, tinted labels). Light appearance can use
    // the fill colour directly; dark appearance needs a lighter tint to stay
    // ≥ 4.5:1 on dark cards.
    lightVars['--primary-text'] = hexToHslTriple(color.text?.light ?? color.light);
    darkVars['--primary-text'] = hexToHslTriple(color.text?.dark ?? buildHueScale(color, 'dark')['300']);
    lightVars['--ring'] = hexToHslTriple(color.ring?.light ?? color.light);
    darkVars['--ring'] = hexToHslTriple(color.ring?.dark ?? color.dark);
    accentBlocks[name] = { light: lightVars, dark: darkVars };
  }

  return { light, dark, accentBlocks };
}

export { SHADES };
