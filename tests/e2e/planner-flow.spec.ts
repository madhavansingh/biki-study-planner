import { expect, test } from '@playwright/test';

import { fillValidConfig, generatePlan, toggleSubject } from './helpers/planner.ts';

test.describe('Planner core flows (E2E 1–4, 13)', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await page.evaluate(() => {
      localStorage.clear();
    });
    await page.reload();
  });

  test('E2E 1: first visit shows empty state and accessible controls', async ({ page }) => {
    await expect(page.getByRole('heading', { name: /plan your week/i })).toBeVisible();
    await expect(page.getByText('No study plan yet')).toBeVisible();
    await expect(page.getByRole('button', { name: /generate plan/i })).toBeDisabled();

    await page.getByRole('button', { name: /start with your exam date/i }).click();
    await expect(page.getByLabel('Exam date')).toBeFocused();
  });

  test('E2E 2: invalid configuration disables Generate and shows correction messages', async ({
    page,
  }) => {
    await page.getByLabel('Exam date').fill('2026-12-07');
    await page.getByLabel('Exam date').blur();
    await expect(page.getByText(/must be after/i)).toBeVisible();

    await page.getByLabel('Study time per day').fill('15');
    await page.getByLabel('Study time per day').blur();
    await expect(page.getByText(/at least 30 minutes/i)).toBeVisible();

    await toggleSubject(page, 'Mathematics');
    await toggleSubject(page, 'Mathematics');
    await expect(page.getByText(/select at least one subject/i)).toBeVisible();
    await expect(page.getByRole('button', { name: /generate plan/i })).toBeDisabled();
  });

  test('E2E 3: valid configuration generates a bounded, capacity-compliant plan', async ({
    page,
  }) => {
    await fillValidConfig(page, {
      examDate: '2026-12-11',
      dailyMinutes: '120',
      subjects: ['Mathematics', 'Science'],
      adjustWhenBehind: true,
    });

    await page.getByRole('button', { name: /generate plan/i }).click();
    await expect(
      page.getByRole('status').filter({ hasText: 'Generating your plan…' }),
    ).toBeVisible();

    await page.locator('article').first().waitFor({ state: 'visible' });
    const count = await page.locator('article').count();
    expect(count).toBeGreaterThan(0);
    expect(count).toBeLessThanOrEqual(12);
    await expect(page.getByText('Adjustable schedule')).toBeVisible();
    await expect(page.getByText('Not started')).toBeVisible();
  });

  test('E2E 4: fixed vs adjustable schedule produces observable differences', async ({ page }) => {
    await fillValidConfig(page, { adjustWhenBehind: true });
    await generatePlan(page);
    await expect(page.getByText('Adjustable schedule')).toBeVisible();
    expect(await page.getByText('Catch-up slot').count()).toBeGreaterThan(0);

    await page.getByRole('switch').click();
    await generatePlan(page);
    await expect(page.getByText('Fixed schedule')).toBeVisible();
    await expect(page.getByText('Catch-up slot')).toHaveCount(0);
  });

  test('E2E 13: empty successful response shows explicit empty state', async ({ page }) => {
    await page.getByLabel('Scenario').selectOption('emptyPlan');
    await fillValidConfig(page);
    await page.getByRole('button', { name: /generate plan/i }).click();

    await expect(page.getByText('No sessions could be scheduled')).toBeVisible();
    await expect(page.locator('article')).toHaveCount(0);
    await expect(page.getByText('0 sessions')).toBeVisible();
  });
});
