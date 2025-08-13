import { expect, test } from '@playwright/test';
import { screenshotOnFailure } from './test-utils';

test.afterEach(async ({ page }, testInfo) => {
  await screenshotOnFailure(page, testInfo);
});

test.describe('Confirm Password Reset Page', () => {
  test.beforeEach(async ({ page }) => {
    await page.route('**/auth/confirm', async (route) => {
      await route.fulfill({
        status: 201,
        contentType: 'application/json',
        body: JSON.stringify({ success: true }),
      });
    });

    await page.goto(
      '/confirm-password-reset?token_hash=validtoken&type=password_reset&next=/reset-password',
    );
    await page.waitForLoadState('networkidle');
  });

  test('should display confirmation page content', async ({ page }) => {
    await expect(page.locator('#confirm-password-reset-page')).toBeVisible();

    await expect(
      page.locator('text=Confirm Password Recovery').first(),
    ).toBeVisible();

    await expect(
      page.locator(
        'text=Please click the button below to confirm and proceed to reset your password.',
      ),
    ).toBeVisible();

    const confirmButton = page.getByRole('button', {
      name: 'Confirm Password Recovery',
    });
    await expect(confirmButton).toBeVisible();
  });

  test('should confirm password reset on button click and navigate', async ({
    page,
  }) => {
    await page
      .getByRole('button', { name: 'Confirm Password Recovery' })
      .click();

    await page.waitForFunction(
      () => window.location.pathname === '/reset-password',
    );

    expect(new URL(page.url()).pathname).toBe('/reset-password');
  });
});
