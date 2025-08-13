import { expect, test } from '@playwright/test';
import { screenshotOnFailure } from './test-utils';

test.afterEach(async ({ page }, testInfo) => {
  await screenshotOnFailure(page, testInfo);
});

test.describe('Payments page', () => {
  test.beforeEach(async ({ page }) => {
    await page.route('**/payments/get-payments**', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ payments: [] }),
      });
    });

    await page.goto('/payments');
    await page.waitForLoadState('networkidle');
  });

  test('should switch tabs correctly', async ({ page }) => {
    await page.waitForSelector('#tab-pending');

    await expect(page.locator('#tab-pending')).toHaveAttribute(
      'aria-selected',
      'true',
    );

    await page.click('#tab-made');
    await expect(page.locator('#tab-made')).toHaveAttribute(
      'aria-selected',
      'true',
    );

    await page.click('#tab-received');
    await expect(page.locator('#tab-received')).toHaveAttribute(
      'aria-selected',
      'true',
    );
  });

  test('should display correct table headers in Payments Made tab', async ({
    page,
  }) => {
    await page.click('#tab-made');

    await expect(page.locator('#th-date')).toHaveText('Date');
    await expect(page.locator('#th-amount')).toHaveText('Amount');

    await expect(page.locator('#th-recipient')).toHaveText('Recipient');
    await expect(page.locator('#th-ride')).toHaveText('Ride');
    await expect(page.locator('#th-status')).toHaveText('Status');
  });

  test('should display correct table headers in Payments Received tab', async ({
    page,
  }) => {
    await page.click('#tab-received');

    await expect(page.locator('#th-date')).toHaveText('Date');
    await expect(page.locator('#th-amount')).toHaveText('Amount');

    await expect(page.locator('#th-payer')).toHaveText('Payer');
    await expect(page.locator('#th-ride')).toHaveText('Ride');
    await expect(page.locator('#th-status')).toHaveText('Status');
  });
});
