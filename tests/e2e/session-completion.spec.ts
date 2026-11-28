import { expect, test } from '@playwright/test';

import { fillValidConfig, generatePlan } from './helpers/planner.ts';

test.describe('Session completion & failure recovery (E2E 5, 8)', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await page.evaluate(() => {
      localStorage.clear();
    });
    await page.reload();
  });

  test('E2E 5: completes a session, updates progress, and reverses cleanly', async ({ page }) => {
    await fillValidConfig(page);
    await generatePlan(page);

    const progressRegion = page.getByRole('region', { name: 'Progress' });
    await expect(progressRegion.getByText('Not started')).toBeVisible();

    await page
      .getByRole('button', { name: /mark complete:/i })
      .first()
      .click();
    await expect(page.getByText('Completed', { exact: true }).first()).toBeVisible();
    await expect(progressRegion.getByText('In progress')).toBeVisible();

    await page
      .getByRole('button', { name: /mark incomplete:/i })
      .first()
      .click();
    await expect(progressRegion.getByText('Not started')).toBeVisible();
  });

  test('E2E 8: completion failure keeps confirmed state & progress unchanged, then Retry succeeds', async ({
    page,
  }) => {
    await fillValidConfig(page);
    await generatePlan(page);

    await page.getByLabel('Scenario').selectOption('completionFails');
    await page
      .getByRole('button', { name: /mark complete:/i })
      .first()
      .click();

    const firstCard = page.locator('article').first();
    await expect(firstCard.getByRole('alert')).toBeVisible();
    await expect(firstCard.getByText('Not done yet')).toBeVisible();
    await expect(firstCard.getByText('Not saved', { exact: true })).toBeVisible();
    await expect(
      page.getByRole('region', { name: 'Progress' }).getByText('Not started'),
    ).toBeVisible();

    await page.getByLabel('Scenario').selectOption('normal');
    await firstCard.getByRole('button', { name: /try again:/i }).click();
    await expect(firstCard.getByText('Completed', { exact: true })).toBeVisible();
    await expect(firstCard.getByText('Not saved')).toHaveCount(0);
  });
});
