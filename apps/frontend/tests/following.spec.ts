import { expect, test } from '@playwright/test';
import { screenshotOnFailure } from './test-utils';

test.afterEach(async ({ page }, testInfo) => {
  await screenshotOnFailure(page, testInfo);
});

test.describe('Following Page', () => {
  test.beforeEach(async ({ page }) => {
    await page.route('**/profile/all-users/**', (route) => {
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify([
          {
            userId: 'user1',
            firstName: 'Alice',
            lastName: 'Smith',
            avatar: '/avatar1.png',
            universities: { universityName: 'University A' },
          },
          {
            userId: 'user2',
            firstName: 'Bob',
            lastName: 'Jones',
            avatar: '/avatar2.png',
            universities: { universityName: 'University B' },
          },
        ]),
      });
    });

    await page.route('**/follow/following/**', (route) => {
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ following: [] }),
      });
    });

    await page.route('**/commute/combined', (route) => {
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify([]),
      });
    });

    await page.route('**/commute/joined/**', (route) => {
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify([]),
      });
    });

    await page.route('**/join-requests**', (route) => {
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify([]),
      });
    });
  });

  test('displays "No Followed Users" message when there are no followed users', async ({
    page,
  }) => {
    await page.goto('/following', { waitUntil: 'networkidle' });
    await page.waitForTimeout(1500);

    const followingPage = page.locator('#following-page');
    await followingPage.waitFor({ state: 'visible', timeout: 5000 });

    await page.click('#tab-following');

    const noFollowedUsersHeading = page.locator('#no-followed-users-heading');
    await expect(noFollowedUsersHeading).toBeVisible();
    await expect(noFollowedUsersHeading).toHaveText('No Followed Users');
  });

  test('should switch tabs and display SearchUsers content', async ({
    page,
  }) => {
    await page.goto('/following', { waitUntil: 'networkidle' });
    await page.waitForTimeout(1500);

    await page.click('#tab-search');

    await expect(page.locator('text=Start Searching')).toBeVisible();
  });
});
