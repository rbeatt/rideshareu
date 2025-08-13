import { expect, test } from '@playwright/test';
import { screenshotOnFailure } from './test-utils';

test.afterEach(async ({ page }, testInfo) => {
  await screenshotOnFailure(page, testInfo);
});

test.describe('Account Information Page', () => {
  test.beforeEach(async ({ page }) => {
    await page.route('**/auth/refresh', (route) => {
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ message: 'Refreshed successfully' }),
      });
    });

    await page.route('**/auth/status', (route) => {
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ authStatus: { isAuthenticated: true } }),
      });
    });

    await page.route('**/auth/session', (route) => {
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          accessToken: 'fakeAccessToken',
          refreshToken: 'fakeRefreshToken',
        }),
      });
    });

    await page.route('**/auth/user', (route) => {
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          success: true,
          user: { userId: 'user1', email: 'alice@example.com' },
        }),
      });
    });

    await page.route('**/profile/view/**', (route) => {
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          userId: 'fake-user-id-1234',
          firstName: 'Alice',
          lastName: 'Smith',
          vehicleId: 9999,
          vehicles: { make: 'TOYOTA' },
          universityId: 101,
          universities: { universityName: 'Mock University' },
          emergencyFirstName: 'Emergency',
          emergencyLastName: 'Contact',
          emergencyEmail: 'emergency@example.com',
          avatar:
            'https://cdn.example.com/avatars/fake-user-id-1234/avatar.png',
        }),
      });
    });

    await page.route('**/commutes/user/user1/history', (route) => {
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify([]),
      });
    });

    await page.route('**/commutes/user/user1/joined', (route) => {
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify([]),
      });
    });

    await page.route('**/commutes/user/user1/combined', (route) => {
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify([]),
      });
    });

    await page.route('**/stripe-customer/stripe-customer-id**', (route) => {
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ success: true, stripeCustomerId: 'cus_123' }),
      });
    });
  });

  test('renders Account Information page with Profile tab visible', async ({
    page,
  }) => {
    await page.goto('/account-information', { waitUntil: 'networkidle' });
    await page.waitForTimeout(1500);

    const accountProfile = page.locator('#account-profile');
    await expect(accountProfile).toBeVisible();

    const accountTitle = page.locator('#account-title');
    await expect(accountTitle).toBeVisible();
    await expect(accountTitle).toHaveText('Your Profile');

    const profileTabContent = page.locator('#profile-tab-content');
    await expect(profileTabContent).toBeVisible();

    const firstNameInput = page.locator('#firstName');
    await expect(firstNameInput).toBeVisible();
    await expect(firstNameInput).toHaveValue('Alice');
  });

  test('switches to Settings tab and displays settings content', async ({
    page,
  }) => {
    await page.goto('/account-information', { waitUntil: 'networkidle' });
    await page.waitForTimeout(1500);

    await page.click('#tab-settings');

    const settingsTabContent = page.locator('#settings-tab-content');
    await expect(settingsTabContent).toBeVisible();

    await expect(page.locator('#change-password-button')).toBeVisible();
    await expect(page.locator('#change-email-button')).toBeVisible();
    await expect(page.locator('#update-payment-button')).toBeVisible();
  });

  test('switches to Active Commutes tab and shows no active rides message', async ({
    page,
  }) => {
    await page.goto('/account-information', { waitUntil: 'networkidle' });
    await page.waitForTimeout(1500);

    await page.click('#tab-active-commutes');

    const activeCommutesContent = page.locator('#active-commutes');
    await expect(activeCommutesContent).toBeVisible();

    await expect(page.locator('text=No active rides found.')).toBeVisible();
  });

  test('switches to Joined Commutes tab and shows no joined commutes message', async ({
    page,
  }) => {
    await page.goto('/account-information', { waitUntil: 'networkidle' });
    await page.waitForTimeout(1500);

    await page.click('#tab-joined-commutes');

    const joinedCommutesContent = page.locator('#joined-commutes');
    await expect(joinedCommutesContent).toBeVisible();

    await expect(page.locator('text=No joined commutes found.')).toBeVisible();
  });

  test('switches to Commute History tab and shows no history message', async ({
    page,
  }) => {
    await page.goto('/account-information', { waitUntil: 'networkidle' });
    await page.waitForTimeout(1500);

    await page.click('#tab-commute-history');

    const historyContent = page.locator('#commute-history');
    await expect(historyContent).toBeVisible();

    await expect(
      page.locator('text=No commute history available.'),
    ).toBeVisible();
  });
});
