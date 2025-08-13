import { expect, test } from '@playwright/test';
import { screenshotOnFailure } from './test-utils';

test.afterEach(async ({ page }, testInfo) => {
  await screenshotOnFailure(page, testInfo);
});

test.describe('Confirm Account Creation Page', () => {
  test.beforeEach(async ({ page }) => {
    await page.route('**/auth/confirm', async (route) => {
      await route.fulfill({
        status: 201,
        contentType: 'application/json',
        body: JSON.stringify({ success: true }),
      });
    });

    await page.goto(
      '/confirm-account-creation?token_hash=validtoken&type=signup&next=/dashboard',
    );
    await page.waitForLoadState('networkidle');
  });

  test('should display confirmation page content', async ({ page }) => {
    await expect(page.locator('#confirm-account-creation-page')).toBeVisible();

    await expect(
      page.locator('text=Confirm Account Creation').first(),
    ).toBeVisible();

    await expect(
      page.locator(
        'text=Please click the button below to confirm and finish creating your account.',
      ),
    ).toBeVisible();

    const confirmButton = page.getByRole('button', {
      name: 'Confirm Account Creation',
    });
    await expect(confirmButton).toBeVisible();
  });

  test('should confirm account on button click and navigate to dashboard', async ({
    page,
  }) => {
    await page
      .getByRole('button', { name: 'Confirm Account Creation' })
      .click();

    await page.waitForFunction(() => window.location.pathname === '/dashboard');

    expect(new URL(page.url()).pathname).toBe('/dashboard');
  });
});
