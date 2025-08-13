import { expect, test } from '@playwright/test';
import { screenshotOnFailure } from './test-utils';

test.afterEach(async ({ page }, testInfo) => {
  await screenshotOnFailure(page, testInfo);
});

test.describe('Forgot Password Page', () => {
  test.beforeEach(async ({ page }) => {
    await page.route('**/auth/reset-password', async (route) => {
      await route.fulfill({
        status: 201,
        contentType: 'application/json',
        body: JSON.stringify({
          success: true,
          message: 'Password reset email sent successfully.',
        }),
      });
    });

    await page.goto('/forgot-password');
    await page.waitForLoadState('networkidle');
  });

  test('should display the forgot password form', async ({ page }) => {
    await expect(page.locator('#forgot-password-page')).toBeVisible();

    await expect(page.locator('#forgot-password-form')).toBeVisible();

    await expect(page.locator('text=Forgot Password')).toBeVisible();

    await expect(page.locator('#email')).toBeVisible();
  });

  test('should submit the forgot password form and display confirmation message', async ({
    page,
  }) => {
    await page.fill('#email', 'test@qub.ac.uk');

    await page.getByRole('button', { name: 'Reset Password' }).click();

    await expect(page.locator('#forgot-password-confirmation')).toBeVisible();

    await expect(page.locator('text=Check Your Email').first()).toBeVisible();

    await expect(
      page
        .locator("text=We've sent password reset instructions to your email.")
        .first(),
    ).toBeVisible();
  });

  test('should navigate to sign in when confirmation action is clicked', async ({
    page,
  }) => {
    await page.fill('#email', 'test@qub.ac.uk');
    await page.getByRole('button', { name: 'Reset Password' }).click();

    await expect(page.locator('#forgot-password-confirmation')).toBeVisible();

    await page.getByRole('button', { name: 'Return to Sign In' }).click();

    await page.waitForURL('**/sign-in');
    await expect(page).toHaveURL(/sign-in/);
  });
});
