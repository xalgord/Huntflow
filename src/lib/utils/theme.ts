/**
 * Switching between light, dark and system appearance from anywhere in the
 * app (top bar, sidebar, marketing header and footer, command palette,
 * Settings).
 *
 * The change cross-fades with the View Transitions API where it's
 * available. CSS transitions are paused for the switch itself so colours
 * change in one step instead of element by element.
 */
import { browser } from '$app/environment';
import { settingsStore } from '$lib/stores/settingsStore';
import type { Settings } from '$lib/types';

export type ThemeChoice = Settings['theme'];

export const THEME_LABELS: Record<ThemeChoice, string> = {
  system: 'System',
  light: 'Light',
  dark: 'Dark'
};

/** Whether the page is showing the dark appearance right now. */
export function isDarkNow(): boolean {
  return browser && document.documentElement.classList.contains('dark');
}

export async function setTheme(theme: ThemeChoice): Promise<void> {
  const apply = () => settingsStore.update((settings) => ({ ...settings, theme }));
  if (!browser) return;

  const root = document.documentElement;
  const settle = () => requestAnimationFrame(() => root.classList.remove('hf-theme-switching'));
  root.classList.add('hf-theme-switching');

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduceMotion || !('startViewTransition' in document)) {
    try {
      await apply();
    } finally {
      settle();
    }
    return;
  }

  root.classList.add('hf-theme-vt');
  const transition = document.startViewTransition(apply);
  try {
    await transition.updateCallbackDone;
  } catch {
    /* the switch still happened or failed on its own; nothing to undo */
  } finally {
    settle();
  }
  const done = () => root.classList.remove('hf-theme-vt');
  transition.finished.then(done, done);
}

/** Flip between light and dark, whatever the current choice is. */
export function toggleTheme(): Promise<void> {
  return setTheme(isDarkNow() ? 'light' : 'dark');
}
