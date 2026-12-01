import { expect, test } from '@playwright/test';
import { waitForAppReady, watchConsole } from './helpers';

test.describe('program hub', () => {
  test('checklists and activity live on the program, and old links redirect there', async ({ page }) => {
    const consoleWatcher = watchConsole(page);
    await page.goto('/demo?go=/programs');
    await page.waitForURL(/\/programs$/, { timeout: 30_000 });
    await waitForAppReady(page);

    await page.getByRole('link', { name: /Acme Bug Bounty/ }).first().click();
    await expect(page).toHaveURL(/\/programs\/[^/#?]+/);
    const programUrl = page.url().split('#')[0];
    const programId = programUrl.split('/').pop();

    // Old /targets/:id/methodology links land on the Checklists tab.
    await page.goto(`/targets/${programId}/methodology`);
    await expect(page).toHaveURL(new RegExp(`/programs/${programId}#checklists$`));
    const checklists = page.getByRole('region', { name: 'Checklists' });
    await expect(checklists).toContainText('OWASP Web Security (condensed)');
    await expect(checklists).toContainText('1 vulns found');

    await page.getByRole('button', { name: 'Activity', exact: true }).click();
    const activity = page.getByRole('region', { name: 'Activity' });
    await expect(activity.getByRole('link').first()).toBeVisible();
    await activity.getByRole('radio', { name: 'Findings' }).click();
    await expect(activity).toContainText('IDOR on /v1/users/{id}/orders');

    // The retired program page and timeline redirect too.
    await page.goto(`/targets/${programId}/timeline`);
    await expect(page).toHaveURL(new RegExp(`/programs/${programId}#activity$`));
    await page.goto(`/targets/${programId}`);
    await expect(page).toHaveURL(new RegExp(`/programs/${programId}$`));
    await consoleWatcher.assertClean();
  });

  test('bounty table prices findings awaiting a reward and survives a reload', async ({ page }) => {
    const consoleWatcher = watchConsole(page);
    await page.goto('/demo?go=/programs');
    await page.waitForURL(/\/programs$/, { timeout: 30_000 });
    await waitForAppReady(page);
    await page.getByRole('link', { name: /Acme Bug Bounty/ }).first().click();
    await expect(page).toHaveURL(/\/programs\/[^/#?]+/);

    // The demo program pays $1,500–$4,000 for High, and has one triaged High finding.
    const card = page.getByTestId('program-bounties');
    const save = card.getByTestId('program-bounties-save');
    await expect(card.getByTestId('program-bounties-expected')).toHaveText('$1,500 – $4,000');
    await expect(page.getByTestId('program-expected-stat')).toHaveText('+ $1,500 – $4,000 awaiting');
    await expect(save).toBeDisabled();

    // Bad input is flagged and can't be saved.
    const highMin = card.getByLabel('High minimum');
    const highMax = card.getByLabel('High maximum');
    await highMin.fill('lots');
    await expect(card.getByRole('alert')).toContainText('Use whole amounts');
    await expect(save).toBeDisabled();

    // "$2,000" and "6000" both parse; Enter saves.
    await highMin.fill('$2,000');
    await highMax.fill('6000');
    await highMax.press('Enter');
    await expect(card.getByTestId('program-bounties-expected')).toHaveText('$2,000 – $6,000');
    await expect(page.getByTestId('program-expected-stat')).toHaveText('+ $2,000 – $6,000 awaiting');
    await expect(save).toBeDisabled();

    await page.reload();
    await waitForAppReady(page);
    await expect(page.getByTestId('program-bounties').getByLabel('High minimum')).toHaveValue('2,000');
    await expect(page.getByTestId('program-bounties').getByLabel('High maximum')).toHaveValue('6,000');

    // The finding editor shows what the program pays for the chosen severity.
    await page.getByRole('button', { name: 'Findings', exact: true }).click();
    await page.getByRole('link', { name: /IDOR on \/v1\/users/ }).click();
    await expect(page.getByTestId('finding-severity-bounty')).toHaveText('Acme Bug Bounty pays $2,000 – $6,000 for this severity');
    await page.getByRole('radiogroup', { name: 'Severity' }).getByRole('radio', { name: 'Critical' }).click();
    await expect(page.getByTestId('finding-severity-bounty')).toHaveText('Acme Bug Bounty pays $5,000 – $15,000 for this severity');
    await consoleWatcher.assertClean();
  });
});
