import { expect, test } from '@playwright/test';
import { screenshotOnFailure } from './test-utils';

test.afterEach(async ({ page }, testInfo) => {
  await screenshotOnFailure(page, testInfo);
});

test.describe('Manage Join Requests Page', () => {
  test.beforeEach(async ({ page }) => {
    await page.route('**/join-requests**', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify([]),
      });
    });

    await page.goto('/manage-join-requests');
    await page.waitForLoadState('networkidle');
  });

  test('should display the Manage Join Requests page with organiser and participant tabs', async ({
    page,
  }) => {
    await page.waitForSelector('#manage-join-requests-page');

    await expect(page.locator('#manage-join-requests-page')).toBeVisible();

    await expect(page.locator('#manage-join-requests-card')).toBeVisible();
    await expect(page.locator('#manage-join-requests-title')).toHaveText(
      'Manage Join Requests',
    );

    await expect(page.locator('#manage-join-requests-tabs')).toBeVisible();
    await expect(page.locator('#tab-organiser')).toBeVisible();
    await expect(page.locator('#tab-participant')).toBeVisible();
  });

  test('should switch to participant tab and display its content', async ({
    page,
  }) => {
    await page.getByRole('tab', { name: 'Requests Made' }).click();

    await expect(page.locator('#participant-content')).toBeVisible();

    await expect(page.locator('#participant-tabs')).toBeVisible();
    await expect(page.locator('#participant-pending')).toBeVisible();
    await expect(page.locator('#participant-approved')).toBeVisible();
    await expect(page.locator('#participant-rejected')).toBeVisible();
    await expect(page.locator('#participant-cancelled')).toBeVisible();
    await expect(page.locator('#participant-expired')).toBeVisible();
  });

  test('should switch between organiser tab sub-sections', async ({ page }) => {
    await page.waitForSelector('#organiser-pending-content', {
      state: 'attached',
    });
    await expect(page.locator('#organiser-pending-content')).toHaveAttribute(
      'data-state',
      'active',
    );

    await page.getByRole('tab', { name: 'Approved' }).first().click();
    await page.waitForSelector('#organiser-approved-content', {
      state: 'attached',
    });
    await expect(page.locator('#organiser-approved-content')).toHaveAttribute(
      'data-state',
      'active',
    );

    await page.getByRole('tab', { name: 'Rejected' }).first().click();
    await page.waitForSelector('#organiser-rejected-content', {
      state: 'attached',
    });
    await expect(page.locator('#organiser-rejected-content')).toHaveAttribute(
      'data-state',
      'active',
    );
  });
});
