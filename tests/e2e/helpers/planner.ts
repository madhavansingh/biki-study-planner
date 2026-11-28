import fs from 'node:fs';
import path from 'node:path';

import { expect, type Page } from '@playwright/test';

const axeSource = fs.readFileSync(path.resolve('node_modules/axe-core/axe.min.js'), 'utf8');

export async function toggleSubject(
  page: Page,
  subject: 'Mathematics' | 'Science' | 'English' | 'History',
) {
  await page.locator('label').filter({ hasText: subject }).click();
}

export async function fillValidConfig(
  page: Page,
  options: {
    examDate?: string;
    dailyMinutes?: string;
    subjects?: ('Mathematics' | 'Science' | 'English' | 'History')[];
    adjustWhenBehind?: boolean;
  } = {},
) {
  await page.getByLabel('Exam date').fill(options.examDate ?? '2026-12-10');
  if (options.dailyMinutes !== undefined) {
    await page.getByLabel('Study time per day').fill(options.dailyMinutes);
  }
  for (const subject of options.subjects ?? ['Mathematics', 'History']) {
    await toggleSubject(page, subject);
  }
  if (options.adjustWhenBehind === false) {
    await page.getByRole('switch').click();
  }
}

export async function generatePlan(page: Page) {
  await page.getByRole('button', { name: /generate plan/i }).click();
  await page.locator('article').first().waitFor({ state: 'visible' });
}

export async function expandDevTools(page: Page) {
  const toggle = page.getByRole('button', { name: /dev only/i });
  if ((await toggle.getAttribute('aria-expanded')) === 'false') {
    await toggle.click();
  }
}

export async function selectScenario(page: Page, scenarioId: string) {
  await expandDevTools(page);
  await page.getByLabel('Scenario').selectOption(scenarioId);
}

export async function expectNoHorizontalOverflow(page: Page) {
  const { scrollWidth, innerWidth } = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    innerWidth: window.innerWidth,
  }));
  expect(scrollWidth).toBeLessThanOrEqual(innerWidth);
}

export async function expectNoAxeViolations(page: Page) {
  await page.evaluate(axeSource);
  const violations = await page.evaluate(async () => {
    const w = window as unknown as {
      axe: {
        run: (
          doc: Document,
          opts: object,
        ) => Promise<{ violations: { id: string; description: string }[] }>;
      };
    };
    const res = await w.axe.run(document, {
      runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'] },
    });
    return res.violations;
  });
  expect(violations).toEqual([]);
}
