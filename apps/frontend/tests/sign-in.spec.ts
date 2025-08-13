import { expect, test } from '@playwright/test';
import { screenshotOnFailure } from './test-utils';

test.afterEach(async ({ page }, testInfo) => {
  await screenshotOnFailure(page, testInfo);
});

test.describe('Sign In Page', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/sign-in');
    await page.waitForLoadState('networkidle');
  });

  test('renders the sign in page', async ({ page }) => {
    await expect(page.locator('#sign-in-title')).toHaveText('Sign In');
    await expect(page.locator('#email')).toBeVisible();
    await expect(page.locator('#password')).toBeVisible();
    await expect(page.locator('#sign-in-button')).toBeVisible();
    await expect(page.locator('#create-account-link')).toBeVisible();
    await expect(page.locator('#forgot-password-link')).toBeVisible();
  });

  test('displays error on sign in failure', async ({ page }) => {
    await page.route('**/auth/sign-in', async (route) => {
      await route.fulfill({
        status: 400,
        contentType: 'application/json',
        body: JSON.stringify({ message: 'Invalid credentials' }),
      });
    });

    await page.fill('#email', 'fail@qub.ac.uk');
    await page.fill('#password', 'wrongpassword');
    await page.click('#sign-in-button');

    await expect(page.locator('#password')).toHaveValue('');

    await expect(page).toHaveURL('/sign-in');
  });

  test('successfully signs in and navigates to dashboard', async ({ page }) => {
    await page.route('**/auth/sign-in', async (route) => {
      await route.fulfill({
        status: 201,
        contentType: 'application/json',
        body: JSON.stringify({}),
      });
    });

    await page.route('**/auth/user', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          user: { userId: '123', email: 'test@qub.ac.uk' },
        }),
      });
    });

    await page.fill('#email', 'test@qub.ac.uk');
    await page.fill('#password', 'correctpassword');
    await page.click('#sign-in-button');

    await page.waitForURL('/dashboard');
  });
});
