import { expect, test } from '@playwright/test';
import { gotoAppRoute, seedDemoApp, waitForAppReady, watchConsole } from './helpers';

const isDark = (page: import('@playwright/test').Page) =>
  page.evaluate(() => document.documentElement.classList.contains('dark'));

test.describe('theme switcher', () => {
  test('the top bar toggle flips light and dark and the choice survives a reload', async ({ page }) => {
    const consoleWatcher = watchConsole(page);
    // The demo seed saves the dark theme.
    await seedDemoApp(page);
    await gotoAppRoute(page, '/dashboard');
    const topbar = page.locator('header.hf-topbar');

    await expect.poll(() => isDark(page)).toBe(true);
    await topbar.getByRole('button', { name: 'Switch to light theme' }).click();
    await expect.poll(() => isDark(page)).toBe(false);
    await expect(topbar.getByRole('button', { name: 'Switch to dark theme' })).toBeVisible();

    await page.reload();
    await waitForAppReady(page);
    await expect.poll(() => isDark(page)).toBe(false);

    await topbar.getByRole('button', { name: 'Switch to dark theme' }).click();
    await expect.poll(() => isDark(page)).toBe(true);
    await consoleWatcher.assertClean();
  });

  test('the sidebar switcher offers system, light and dark', async ({ page, isMobile }) => {
    test.skip(isMobile, 'The sidebar switcher is in the drawer on phones');
    await page.emulateMedia({ colorScheme: 'dark' });
    await seedDemoApp(page);
    await gotoAppRoute(page, '/dashboard');

    const group = page.getByRole('complementary', { name: 'Primary' }).getByRole('radiogroup', { name: 'Theme' });
    // The demo seed saves the dark theme.
    await expect(group.getByRole('radio', { name: 'Dark theme' })).toHaveAttribute('aria-checked', 'true');
    expect(await isDark(page)).toBe(true);

    await group.getByRole('radio', { name: 'Light theme' }).click();
    await expect.poll(() => isDark(page)).toBe(false);
    await expect(group.getByRole('radio', { name: 'Light theme' })).toHaveAttribute('aria-checked', 'true');

    await group.getByRole('radio', { name: 'System theme' }).click();
    await expect.poll(() => isDark(page)).toBe(true);
  });

  test('marketing pages have a header toggle and a footer switcher', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'light' });
    await page.goto('/');
    await waitForAppReady(page);
    await expect(page.getByRole('contentinfo').getByRole('radiogroup', { name: 'Theme' })).toBeVisible();
    await page.getByRole('banner').getByRole('button', { name: 'Switch to dark theme' }).click();
    await expect.poll(() => isDark(page)).toBe(true);
  });

  test('a saved theme that differs from the first paint swaps colours without fading', async ({ page }) => {
    // First visit on a device: the appearance cache in localStorage is empty,
    // so the page paints light, then the dark theme saved in IndexedDB (the
    // demo seed) arrives. Colours must change in one step, not fade.
    await page.emulateMedia({ colorScheme: 'light' });
    await page.addInitScript(() => {
      const runs: string[] = [];
      (window as unknown as { __colourTransitions: string[] }).__colourTransitions = runs;
      document.addEventListener(
        'transitionrun',
        (event) => {
          if (/color|background|shadow/.test(event.propertyName)) runs.push(event.propertyName);
        },
        true
      );
    });
    await seedDemoApp(page);

    await expect.poll(() => isDark(page)).toBe(true);
    const runs = await page.evaluate(
      () => (window as unknown as { __colourTransitions: string[] }).__colourTransitions
    );
    expect(runs).toEqual([]);
  });
});
