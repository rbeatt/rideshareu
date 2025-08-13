import { expect, test } from '@playwright/test';
import { screenshotOnFailure } from './test-utils';

test.afterEach(async ({ page }, testInfo) => {
  await screenshotOnFailure(page, testInfo);
});

test.describe('Dashboard Page', () => {
  test.beforeEach(async ({ page }) => {
    await page.route('**/commutes/combined', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify([]),
      });
    });

    await page.route('**/profile/view/*', (route) => {
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({}),
      });
    });

    await page.goto('/dashboard');
    await page.waitForLoadState('networkidle');
    await page.waitForSelector('#dashboard-container');
  });

  test('should display the dashboard container', async ({ page }) => {
    await expect(page.locator('#dashboard-container')).toBeVisible();
  });

  test('should display filter elements', async ({ page }) => {
    await expect(page.locator('text=Start Location')).toBeVisible();
    await expect(page.locator('text=End Location')).toBeVisible();
    await expect(page.locator('text=Select Transport Mode')).toBeVisible();
    await expect(page.locator('text=Select date')).toBeVisible();
    await expect(page.locator('text=Reset Filters')).toBeVisible();
  });

  test('should display no commutes message when API returns an empty list', async ({
    page,
  }) => {
    await expect(page.locator('#no-commutes-message')).toBeVisible();
  });
});
