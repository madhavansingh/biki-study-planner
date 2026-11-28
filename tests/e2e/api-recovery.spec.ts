import { expect, test } from '@playwright/test';

import { fillValidConfig, generatePlan, toggleSubject } from './helpers/planner.ts';

test.describe('API recovery & rate limiting (E2E 6, 7)', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await page.evaluate(() => {
      localStorage.clear();
    });
    await page.reload();
  });

  test('E2E 6: HTTP 503 preserves previous confirmed plan and recovers on Retry', async ({
    page,
  }) => {
    await fillValidConfig(page);
    await generatePlan(page);
    const initialCount = await page.locator('article').count();

    await page.getByLabel('Scenario').selectOption('unavailableOnce');
    await toggleSubject(page, 'Science');
    await page.getByRole('button', { name: /generate plan/i }).click();

    const planRegion = page.getByRole('region', { name: 'Your study week' });
    await expect(planRegion.getByRole('alert')).toContainText(/temporarily unavailable/i);
    await expect(planRegion.getByText('Previous confirmed plan')).toBeVisible();
    await expect(page.locator('article')).toHaveCount(initialCount);

    await planRegion.getByRole('button', { name: /^retry$/i }).click();
    await expect(planRegion.getByRole('alert')).toHaveCount(0);
    await expect(planRegion.getByText('Science').first()).toBeVisible();
  });

  test('E2E 7: HTTP 429 enforces Retry-After countdown and disables Retry until elapsed', async ({
    page,
  }) => {
    await page.getByLabel('Scenario').selectOption('rateLimited429');
    await fillValidConfig(page);
    await page.getByRole('button', { name: /generate plan/i }).click();

    const planRegion = page.getByRole('region', { name: 'Your study week' });
    await expect(planRegion.getByRole('alert')).toContainText(/too many requests/i);
    await expect(planRegion.getByRole('timer')).toBeVisible();
    await expect(page.getByRole('button', { name: /generate plan/i })).toBeDisabled();
  });
});
