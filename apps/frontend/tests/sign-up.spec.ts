import { expect, test } from '@playwright/test';
import { screenshotOnFailure } from './test-utils';

test.afterEach(async ({ page }, testInfo) => {
  await screenshotOnFailure(page, testInfo);
});

test.describe('Sign Up Page', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/sign-up');
    await page.waitForLoadState('networkidle');
  });

  test('renders the sign up page', async ({ page }) => {
    const title = page.locator('#sign-up-title');
    await expect(title).toHaveText('Create an Account');
  });

  test('displays error and clears password fields on mismatched passwords', async ({
    page,
  }) => {
    await page.fill('#email', 'test@qub.ac.uk');
    await page.fill('#password', 'password123');
    await page.fill('#confirm-password', 'password321');

    await page.click('#create-account-button');

    await expect(page.locator('#password')).toHaveValue('');
    await expect(page.locator('#confirm-password')).toHaveValue('');
  });

  test('successfully signs up and shows confirmation message', async ({
    page,
  }) => {
    await page.route('**/auth/sign-up', async (route) => {
      await route.fulfill({
        status: 201,
        contentType: 'application/json',
        body: JSON.stringify({}),
      });
    });

    await page.fill('#email', 'test@qub.ac.uk');
    await page.fill('#password', 'password123');
    await page.fill('#confirm-password', 'password123');

    await page.click('#create-account-button');

    const confirmation = page.locator('#confirmation-message');
    await expect(confirmation).toBeVisible();
    await expect(confirmation).toContainText('Account Created');
  });
});
