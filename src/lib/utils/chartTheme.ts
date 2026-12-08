/**
 * Chart.js styling that follows the Geist appearance (light or dark).
 *
 * The categorical palette was checked with the dataviz validator: every
 * adjacent pair clears CVD ΔE 8 and normal-vision ΔE 15 in both modes, and
 * the dark steps clear 3:1 on the dark surface. Orange and yellow sit below
 * 3:1 on white, so charts that use slots 2 and 4 keep a legend or labels.
 * Assign slots in order; never cycle past eight.
 */
import type { PayoutSeverity } from '$lib/types';

export const CATEGORICAL_LIGHT = ['#0070f3', '#f76b15', '#12a594', '#f2a600', '#e93d82', '#2f8a3e', '#8e4ec6', '#e5484d'];
export const CATEGORICAL_DARK = ['#3291ff', '#f76b15', '#12a594', '#c98a00', '#e93d82', '#2e8f40', '#9d6ce0', '#f2555a'];

/** Severity keeps its own reserved colours, matching the severity badges. */
const SEVERITY_LIGHT: Record<PayoutSeverity, string> = {
  critical: '#e5484d',
  high: '#f76b15',
  medium: '#f2a600',
  low: '#0070f3',
  informational: '#8f8f8f'
};
const SEVERITY_DARK: Record<PayoutSeverity, string> = {
  critical: '#f2555a',
  high: '#f76b15',
  medium: '#c98a00',
  low: '#3291ff',
  informational: '#737373'
};

export interface ChartTheme {
  dark: boolean;
  /** Axis labels and legend text. */
  text: string;
  /** Recessive grid lines. */
  grid: string;
  /** Chart surface (used for gaps between filled marks). */
  surface: string;
  categorical: string[];
  severity: Record<PayoutSeverity, string>;
  /** The single-series colour (slot 1). */
  series: string;
  /** Translucent fill under a single line series. */
  seriesFill: string;
  font: { family: string; size: number };
  tooltip: {
    backgroundColor: string;
    borderColor: string;
    borderWidth: number;
    titleColor: string;
    bodyColor: string;
    padding: number;
    cornerRadius: number;
    displayColors: boolean;
    boxPadding: number;
  };
}

export function isDarkAppearance(): boolean {
  return typeof document !== 'undefined' && document.documentElement.classList.contains('dark');
}

export function chartTheme(dark = isDarkAppearance()): ChartTheme {
  const categorical = dark ? CATEGORICAL_DARK : CATEGORICAL_LIGHT;
  return {
    dark,
    text: dark ? '#a1a1a1' : '#666666',
    grid: dark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.06)',
    surface: dark ? '#0a0a0a' : '#ffffff',
    categorical,
    severity: dark ? SEVERITY_DARK : SEVERITY_LIGHT,
    series: categorical[0],
    seriesFill: dark ? 'rgba(50, 145, 255, 0.14)' : 'rgba(0, 112, 243, 0.08)',
    font: { family: '"Geist Variable", Geist, ui-sans-serif, system-ui, sans-serif', size: 12 },
    tooltip: {
      backgroundColor: dark ? '#0a0a0a' : '#ffffff',
      borderColor: dark ? 'rgba(255, 255, 255, 0.14)' : 'rgba(0, 0, 0, 0.08)',
      borderWidth: 1,
      titleColor: dark ? '#ededed' : '#171717',
      bodyColor: dark ? '#a1a1a1' : '#4d4d4d',
      padding: 10,
      cornerRadius: 8,
      displayColors: true,
      boxPadding: 4
    }
  };
}

/** Shared scale options: recessive grid, no axis borders, text-token ticks. */
export function chartScales(theme: ChartTheme, opts: { precision?: number } = {}) {
  return {
    x: {
      ticks: { color: theme.text, font: theme.font },
      grid: { display: false },
      border: { display: false }
    },
    y: {
      beginAtZero: true,
      ticks: { color: theme.text, font: theme.font, precision: opts.precision },
      grid: { color: theme.grid },
      border: { display: false }
    }
  };
}

/**
 * Calls `callback` whenever the page switches between light and dark, so a
 * chart can rebuild with the right colours. Returns a cleanup function.
 */
export function onAppearanceChange(callback: () => void): () => void {
  if (typeof document === 'undefined' || typeof MutationObserver === 'undefined') return () => {};
  let dark = isDarkAppearance();
  const observer = new MutationObserver(() => {
    const next = isDarkAppearance();
    if (next === dark) return;
    dark = next;
    callback();
  });
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
  return () => observer.disconnect();
}
