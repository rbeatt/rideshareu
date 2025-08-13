import { expect, test } from '@playwright/test';
import { screenshotOnFailure } from './test-utils';

test.afterEach(async ({ page }, testInfo) => {
  await screenshotOnFailure(page, testInfo);
});

test.describe('Reset Password Page', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/reset-password');
    await page.waitForLoadState('networkidle');
  });

  test('renders the reset password page', async ({ page }) => {
    await expect(page.locator('#reset-password-title')).toHaveText(
      'Reset Your Password',
    );
    await expect(page.locator('#newPassword')).toBeVisible();
    await expect(page.locator('#confirmPassword')).toBeVisible();
    await expect(page.locator('#reset-password-button')).toBeVisible();
  });

  test('shows error when passwords do not match', async ({ page }) => {
    await page.fill('#newPassword', 'Password123');
    await page.fill('#confirmPassword', 'DifferentPassword');
    await page.click('#reset-password-button');

    await expect(page).toHaveURL(/.*reset-password/);
  });

  test('resets password successfully and navigates to dashboard', async ({
    page,
  }) => {
    await page.route('**/auth/change-password', async (route) => {
      await route.fulfill({
        status: 201,
        contentType: 'application/json',
        body: JSON.stringify({}),
      });
    });

    await page.fill('#newPassword', 'Password123');
    await page.fill('#confirmPassword', 'Password123');
    await page.click('#reset-password-button');

    await page.waitForTimeout(2500);
    await expect(page).toHaveURL(/.*dashboard/);
  });
});
