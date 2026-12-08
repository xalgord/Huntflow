import plugin from 'tailwindcss/plugin';
import { buildCssVariables, hueAliases, scaleRefs } from './tailwind.tokens.js';

const grayBg = scaleRefs('gray-bg');
const grayText = scaleRefs('gray-text');
const grayBorder = scaleRefs('gray-border');
const grayNames = ['zinc', 'slate', 'neutral', 'gray', 'stone'];

const withGrays = (scale) => Object.fromEntries(grayNames.map((name) => [name, scale]));
const hueColors = Object.fromEntries(
  Object.entries(hueAliases).map(([tailwindName, systemName]) => [tailwindName, scaleRefs(systemName)])
);

const { light, dark, accentBlocks } = buildCssVariables();

/**
 * Emits every design token as a CSS custom property. Light values live on
 * `:root`, dark values on `.dark`, and each accent overrides the
 * `--hf-accent-*` / `--primary` family for both appearances.
 */
const tokenPlugin = plugin(({ addBase }) => {
  addBase({
    ':root': { ...light, ...accentBlocks.mono.light },
    // `.dark` (not just `:root.dark`) so a subtree can opt into dark
    // appearance — the marketing pages use this.
    '.dark': { ...dark, ...accentBlocks.mono.dark }
  });
  for (const [name, block] of Object.entries(accentBlocks)) {
    addBase({
      [`:root[data-accent='${name}']`]: block.light,
      [`:root[data-accent='${name}'].dark, :root[data-accent='${name}'] .dark`]: block.dark
    });
  }
});

/** @type {import('tailwindcss').Config} */
const config = {
  darkMode: 'class',
  content: ['./src/**/*.{html,js,svelte,ts}'],
  theme: {
    extend: {
      colors: {
        ...withGrays(grayBg),
        ...hueColors,
        border: 'hsl(var(--border) / <alpha-value>)',
        input: 'hsl(var(--input) / <alpha-value>)',
        ring: 'hsl(var(--ring) / <alpha-value>)',
        background: 'hsl(var(--background) / <alpha-value>)',
        foreground: 'hsl(var(--foreground) / <alpha-value>)',
        card: {
          DEFAULT: 'hsl(var(--card) / <alpha-value>)',
          foreground: 'hsl(var(--card-foreground) / <alpha-value>)'
        },
        popover: {
          DEFAULT: 'hsl(var(--popover) / <alpha-value>)',
          foreground: 'hsl(var(--popover-foreground) / <alpha-value>)'
        },
        muted: {
          DEFAULT: 'hsl(var(--muted) / <alpha-value>)',
          foreground: 'hsl(var(--muted-foreground) / <alpha-value>)'
        },
        accent: {
          DEFAULT: 'hsl(var(--accent) / <alpha-value>)',
          foreground: 'hsl(var(--accent-foreground) / <alpha-value>)'
        },
        destructive: {
          DEFAULT: 'hsl(var(--destructive) / <alpha-value>)',
          foreground: 'hsl(var(--destructive-foreground) / <alpha-value>)'
        },
        primary: {
          DEFAULT: 'hsl(var(--primary) / <alpha-value>)',
          foreground: 'hsl(var(--primary-foreground) / <alpha-value>)',
          ...scaleRefs('accent')
        },
        priority: {
          p0: 'hsl(var(--hf-red-500) / <alpha-value>)',
          p1: 'hsl(var(--hf-orange-500) / <alpha-value>)',
          p2: 'hsl(var(--hf-yellow-500) / <alpha-value>)',
          p3: 'hsl(var(--hf-gray-text-500) / <alpha-value>)'
        },
        status: {
          recon: 'hsl(var(--hf-blue-500) / <alpha-value>)',
          testing: 'hsl(var(--hf-orange-500) / <alpha-value>)',
          reported: 'hsl(var(--hf-indigo-500) / <alpha-value>)',
          paid: 'hsl(var(--hf-green-500) / <alpha-value>)',
          closed: 'hsl(var(--hf-gray-text-500) / <alpha-value>)',
          archived: 'hsl(var(--hf-gray-text-600) / <alpha-value>)'
        },
        severity: {
          critical: 'hsl(var(--hf-red-500) / <alpha-value>)',
          high: 'hsl(var(--hf-orange-500) / <alpha-value>)',
          medium: 'hsl(var(--hf-yellow-500) / <alpha-value>)',
          low: 'hsl(var(--hf-blue-500) / <alpha-value>)',
          info: 'hsl(var(--hf-gray-text-500) / <alpha-value>)'
        }
      },
      // Role-specific gray scales: labels, separators and placeholders use
      // their own ramps; everything else uses the fill ramp.
      textColor: {
        ...withGrays(grayText),
        primary: {
          DEFAULT: 'hsl(var(--primary-text) / <alpha-value>)',
          foreground: 'hsl(var(--primary-foreground) / <alpha-value>)',
          ...scaleRefs('accent')
        }
      },
      placeholderColor: withGrays(grayText),
      borderColor: withGrays(grayBorder),
      divideColor: withGrays(grayBorder),
      ringColor: withGrays(grayBorder),
      outlineColor: withGrays(grayBorder),
      fontFamily: {
        sans: [
          '"Geist Variable"',
          'Geist',
          'ui-sans-serif',
          'system-ui',
          '-apple-system',
          '"Segoe UI"',
          'Roboto',
          'Arial',
          'sans-serif',
          '"Apple Color Emoji"',
          '"Segoe UI Emoji"'
        ],
        mono: [
          '"Geist Mono Variable"',
          '"Geist Mono"',
          'ui-monospace',
          'SFMono-Regular',
          '"Roboto Mono"',
          'Menlo',
          'Monaco',
          'Consolas',
          '"Liberation Mono"',
          'monospace'
        ]
      },
      // Geist uses three weights: 400 (read), 500 (interact), 600 (announce).
      // `font-bold` and heavier collapse to 600 so legacy markup stays on
      // the system.
      fontWeight: {
        bold: '600',
        extrabold: '600',
        black: '600'
      },
      fontSize: {
        // Geist type ramp. Tracking tightens as size grows.
        caption: ['0.75rem', { lineHeight: '1rem' }],
        footnote: ['0.75rem', { lineHeight: '1rem' }],
        subhead: ['0.8125rem', { lineHeight: '1.125rem' }],
        callout: ['0.875rem', { lineHeight: '1.25rem' }],
        body: ['0.875rem', { lineHeight: '1.375rem' }],
        headline: ['1rem', { lineHeight: '1.5rem', letterSpacing: '-0.02em', fontWeight: '600' }],
        title3: ['1.25rem', { lineHeight: '1.625rem', letterSpacing: '-0.02em' }],
        title2: ['1.5rem', { lineHeight: '2rem', letterSpacing: '-0.04em' }],
        title1: ['2rem', { lineHeight: '2.5rem', letterSpacing: '-0.04em' }],
        'large-title': ['2.5rem', { lineHeight: '3rem', letterSpacing: '-0.05em' }],
        display: ['3rem', { lineHeight: '3.5rem', letterSpacing: '-0.05em' }]
      },
      // Geist radii: 6px for controls, 8px for rows and small panels, 12px
      // for cards, menus and dialogs, 16px for full-screen sheets.
      borderRadius: {
        sm: '4px',
        DEFAULT: '6px',
        md: '6px',
        lg: '8px',
        xl: '12px',
        '2xl': '12px',
        '3xl': '16px'
      },
      boxShadow: {
        // Shadow-as-border plus Geist's whisper-level elevation.
        border: 'var(--hf-ring)',
        'dark-sm': 'var(--hf-shadow-sm)',
        'dark-md': 'var(--hf-shadow-md)',
        'dark-lg': 'var(--hf-shadow-lg)',
        'dark-xl': 'var(--hf-shadow-xl)',
        'inner-line': 'none',
        menu: 'var(--hf-shadow-menu)',
        sheet: 'var(--hf-shadow-modal)'
      },
      backdropBlur: {
        material: '8px'
      },
      transitionTimingFunction: {
        // Geist-style curves: quick out for entrances, gentle in-out for
        // moves.
        out: 'cubic-bezier(0.16, 1, 0.3, 1)',
        'in-out': 'cubic-bezier(0.65, 0, 0.35, 1)',
        swift: 'cubic-bezier(0.2, 0, 0, 1)'
      },
      keyframes: {
        'fade-in': {
          from: { opacity: '0' },
          to: { opacity: '1' }
        },
        'fade-out': {
          from: { opacity: '1' },
          to: { opacity: '0' }
        },
        'slide-up': {
          from: { opacity: '0', transform: 'translateY(8px)' },
          to: { opacity: '1', transform: 'translateY(0)' }
        },
        'slide-down': {
          from: { opacity: '0', transform: 'translateY(-6px)' },
          to: { opacity: '1', transform: 'translateY(0)' }
        },
        'scale-in': {
          from: { opacity: '0', transform: 'scale(0.96)' },
          to: { opacity: '1', transform: 'scale(1)' }
        },
        'pop-in': {
          from: { opacity: '0', transform: 'scale(0.97) translateY(-4px)' },
          to: { opacity: '1', transform: 'scale(1) translateY(0)' }
        },
        'sheet-up': {
          from: { transform: 'translateY(100%)' },
          to: { transform: 'translateY(0)' }
        },
        'priority-pulse': {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.45' }
        },
        'fade-up': {
          from: { opacity: '0', transform: 'translateY(8px)' },
          to: { opacity: '1', transform: 'translateY(0)' }
        },
        'panel-in': {
          from: { opacity: '0', transform: 'translateY(6px)' },
          to: { opacity: '1', transform: 'translateY(0)' }
        },
        'subtle-shimmer': {
          '0%': { transform: 'translateX(-100%)' },
          '100%': { transform: 'translateX(100%)' }
        },
        'radar-scan': {
          to: { transform: 'rotate(360deg)' }
        }
      },
      animation: {
        'fade-in': 'fade-in 150ms cubic-bezier(0.16, 1, 0.3, 1) both',
        'fade-out': 'fade-out 120ms ease-in both',
        'slide-up': 'slide-up 240ms cubic-bezier(0.16, 1, 0.3, 1) both',
        'slide-down': 'slide-down 200ms cubic-bezier(0.16, 1, 0.3, 1) both',
        'scale-in': 'scale-in 200ms cubic-bezier(0.16, 1, 0.3, 1) both',
        'pop-in': 'pop-in 160ms cubic-bezier(0.16, 1, 0.3, 1) both',
        'sheet-up': 'sheet-up 320ms cubic-bezier(0.16, 1, 0.3, 1) both',
        'priority-pulse': 'priority-pulse 2s ease-in-out infinite',
        'fade-up': 'fade-up 400ms cubic-bezier(0.16, 1, 0.3, 1) both',
        'panel-in': 'panel-in 320ms cubic-bezier(0.16, 1, 0.3, 1) both',
        'subtle-shimmer': 'subtle-shimmer 1.6s ease-in-out infinite',
        'radar-scan': 'radar-scan 7s linear infinite'
      }
    }
  },
  plugins: [tokenPlugin]
};

export default config;
