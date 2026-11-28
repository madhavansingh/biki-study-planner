import { expect, test } from '@playwright/test';

import { fillValidConfig, generatePlan, toggleSubject } from './helpers/planner.ts';

test.describe('Persistence & reload recovery (E2E 11, 12, 14)', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await page.evaluate(() => {
      localStorage.clear();
    });
    await page.reload();
  });

  test('E2E 11: form draft persists across reload', async ({ page }) => {
    await page.getByLabel('Exam date').fill('2026-12-12');
    await page.getByLabel('Study time per day').fill('90');
    await toggleSubject(page, 'English');
    await page.getByRole('switch').click();

    await page.reload();
    await expect(page.getByLabel('Exam date')).toHaveValue('2026-12-12');
    await expect(page.getByLabel('Study time per day')).toHaveValue('90');
    await expect(page.getByRole('checkbox', { name: 'English' })).toBeChecked();
    await expect(page.getByRole('switch')).toHaveAttribute('aria-checked', 'false');
  });

  test('E2E 12: pending completion op survives reload as unsynced and reconciles when online', async ({
    page,
  }) => {
    await fillValidConfig(page);
    await generatePlan(page);

    await page.getByLabel('Scenario').selectOption('completionFails');
    await page
      .getByRole('button', { name: /mark complete:/i })
      .first()
      .click();
    await expect(
      page.locator('article').first().getByText('Not saved', { exact: true }),
    ).toBeVisible();

    // Switch back to normal and reload -> persisted pending op reconciles automatically
    await page.getByLabel('Scenario').selectOption('normal');
    await page.reload();

    const firstCard = page.locator('article').first();
    await expect(firstCard.getByText('Completed', { exact: true })).toBeVisible();
    await expect(firstCard.getByText('Not saved')).toHaveCount(0);
  });

  test('E2E 14: corrupt localStorage values recover calmly without breaking workspace', async ({
    page,
  }) => {
    await page.evaluate(() => {
      localStorage.setItem('biki.planner.form.v1', '{broken-json');
      localStorage.setItem('biki.planner.confirmedPlanId.v1', 'bad id!');
      localStorage.setItem('biki.planner.pendingOps.v1', 'not-an-object');
    });

    await page.reload();
    await expect(page.getByText(/saved form settings could not be read/i)).toBeVisible();
    await expect(page.getByText(/saved plan reference could not be read/i)).toBeVisible();
    await expect(page.getByText(/unsaved session changes could not be read/i)).toBeVisible();

    await fillValidConfig(page);
    await generatePlan(page);
    expect(await page.locator('article').count()).toBeGreaterThan(0);
  });
});
