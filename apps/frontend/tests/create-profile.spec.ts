import { expect, test } from '@playwright/test';
import { screenshotOnFailure } from './test-utils';

test.afterEach(async ({ page }, testInfo) => {
  await screenshotOnFailure(page, testInfo);
});

test.describe('Create Profile Page', () => {
  test.beforeEach(async ({ page }) => {
    await page.route('**/profile/create', async (route) => {
      if (route.request().method() === 'POST') {
        await route.fulfill({
          status: 201,
          contentType: 'application/json',
          body: JSON.stringify({ success: true }),
        });
      } else {
        await route.continue();
      }
    });

    await page.route('**/profile/upload-avatar/**', async (route) => {
      if (route.request().method() === 'POST') {
        await route.fulfill({
          status: 201,
          contentType: 'application/json',
          body: JSON.stringify({
            success: true,
            message: 'Avatar uploaded successfully',
          }),
        });
      } else {
        await route.continue();
      }
    });

    await page.route('**/auth/user', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          success: true,
          user: { userId: 'test-user', email: 'test@test.com' },
        }),
      });
    });

    await page.goto('/create-profile');
    await page.waitForSelector('#create-profile-page');
    await page.waitForLoadState('networkidle');
  });

  test('should display create profile page elements', async ({ page }) => {
    await expect(page.locator('#profile-title')).toHaveText(
      'Create Your Profile',
    );
    await expect(page.locator('#profile-description')).toHaveText(
      'Enter your personal details',
    );
    await expect(page.locator('#create-profile-form')).toBeVisible();
    await expect(page.locator('#firstName')).toBeVisible();
    await expect(page.locator('#lastName')).toBeVisible();
    await expect(page.locator('#email')).toBeVisible();
  });

  test('should create profile successfully without uploading an avatar', async ({
    page,
  }) => {
    await page.fill('#firstName', 'John');
    await page.fill('#lastName', 'Doe');
    await expect(page.locator('#email')).toHaveValue('test@test.com');

    await page.click('button:has-text("Create Profile")');

    await page.waitForFunction(() => window.location.pathname === '/dashboard');
    const currentPath = await page.evaluate(() => window.location.pathname);
    expect(currentPath).toBe('/dashboard');
  });
});
