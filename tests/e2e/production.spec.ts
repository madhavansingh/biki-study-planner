import { expect, test } from '@playwright/test';

import { fillValidConfig, generatePlan } from './helpers/planner.ts';

test.describe('Production build verification (E2E 15)', () => {
  test('excludes developer tools, ignores stored dev scenario, and supports normal planner flow', async ({
    page,
  }) => {
    await page.goto('/');
    await page.evaluate(() => {
      localStorage.clear();
      // Even if a dev scenario key was left in localStorage, production must ignore it.
      localStorage.setItem('biki.mock.scenario.v1', 'unavailable503');
    });
    await page.reload();

    await expect(page.getByRole('complementary', { name: /developer tools/i })).toHaveCount(0);
    await expect(page.getByText(/DEV ONLY/i)).toHaveCount(0);

    await fillValidConfig(page);
    await generatePlan(page);
    expect(await page.locator('article').count()).toBeGreaterThan(0);

    await page
      .getByRole('button', { name: /mark complete:/i })
      .first()
      .click();
    await expect(page.getByText('Completed', { exact: true }).first()).toBeVisible();
  });
});
