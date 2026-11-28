import { expect, test } from '@playwright/test';

import { fillValidConfig, toggleSubject } from './helpers/planner.ts';

test.describe('Concurrency & lost-response reconciliation (E2E 9, 10)', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await page.evaluate(() => {
      localStorage.clear();
    });
    await page.reload();
  });

  test('E2E 9: changing inputs during slow generation cancels stale request', async ({ page }) => {
    await page.getByLabel('Scenario').selectOption('slow');
    await fillValidConfig(page, { subjects: ['Mathematics', 'History'] });
    await page.getByRole('button', { name: /generate plan/i }).click();

    await expect(
      page.getByRole('status').filter({ hasText: 'Generating your plan…' }),
    ).toBeVisible();
    await toggleSubject(page, 'Science');

    await expect(page.getByText(/settings changed while generating/i)).toBeVisible();
    await expect(page.getByRole('button', { name: /generate plan/i })).toBeEnabled();

    await page.getByLabel('Scenario').selectOption('normal');
    await page.getByRole('button', { name: /generate plan/i }).click();
    await page.locator('article').first().waitFor({ state: 'visible' });
    await expect(
      page.getByRole('region', { name: 'Your study week' }).getByText('Science').first(),
    ).toBeVisible();
  });

  test('E2E 10: lostResponse commits on server, times out, and Retry replays without duplicate', async ({
    page,
  }) => {
    await page.getByLabel('Scenario').selectOption('lostResponse');
    await fillValidConfig(page);
    await page.getByRole('button', { name: /generate plan/i }).click();

    const planRegion = page.getByRole('region', { name: 'Your study week' });
    await expect(planRegion.getByRole('alert')).toContainText(/took too long/i);
    await expect(page.getByText(/plans: 1 · operations: 1 · replays: 0/)).toBeVisible();

    await planRegion.getByRole('button', { name: /^retry$/i }).click();
    await page.locator('article').first().waitFor({ state: 'visible' });
    await expect(page.getByText(/plans: 1 · operations: 1 · replays: 1/)).toBeVisible();
  });
});
