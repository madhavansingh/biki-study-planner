import { test } from '@playwright/test';

import {
  expectNoAxeViolations,
  expectNoHorizontalOverflow,
  fillValidConfig,
  generatePlan,
} from './helpers/planner.ts';

const VIEWPORT_WIDTHS = [320, 375, 390, 768, 1024, 1280, 1440] as const;

test.describe('Responsive & accessibility E2E', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await page.evaluate(() => {
      localStorage.clear();
    });
    await page.reload();
  });

  test('zero horizontal overflow across 320px–1440px and WCAG 2.2 AA axe-core passes', async ({
    page,
  }) => {
    await expectNoAxeViolations(page);

    await fillValidConfig(page);
    await generatePlan(page);
    await expectNoAxeViolations(page);

    for (const width of VIEWPORT_WIDTHS) {
      await page.setViewportSize({ width, height: 900 });
      await expectNoHorizontalOverflow(page);
    }

    await page.setViewportSize({ width: 390, height: 844 });
    await expectNoAxeViolations(page);
  });
});
