import Notifications from '@lib/constants/messages';
import { expect, test } from '@playwright/test';
import { screenshotOnFailure } from './test-utils';

test.afterEach(async ({ page }, testInfo) => {
  await screenshotOnFailure(page, testInfo);
});

test.describe('Create Listing Page', () => {
  test.beforeEach(async ({ page }) => {
    await page.route('**/profile/view/**', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          success: true,
          profile: {
            userId: 'test-user',
            vehicleId: 12345,
            universityId: 1,
          },
        }),
      });
    });

    await page.route('**/commutes', async (route, request) => {
      if (request.method() === 'POST') {
        await route.fulfill({
          status: 201,
          contentType: 'application/json',
          body: JSON.stringify({
            success: true,
            message: 'Commute created successfully',
            commuteId: 1,
          }),
        });
      } else {
        await route.continue();
      }
    });
    await page.waitForLoadState('networkidle');
  });

  test('should load the page and create a new ride listing', async ({
    page,
  }) => {
    await page.goto('/create-listing');

    const pageTitle = page.locator('text=Create a New Ride Listing');
    await expect(pageTitle).toBeVisible();

    await page.getByText('Select start location').click();
    await page.getByText('Acton').click();

    await page.getByText('Select Commute Type').click();
    await page.getByText('Cycling').click();

    await page.getByText('Select date').click();
    const weekdayString = getNextWeekdayDay().toString();
    await page.getByText(weekdayString, { exact: true }).click();

    const hourButton = page.locator('#hourDropdown');
    await hourButton.click();
    const timeString = getHourOneHourFromNow();
    await page.getByText(timeString, { exact: true }).click();

    const descriptionTextarea = page.locator('#description');
    await descriptionTextarea.fill('Test ride listing');

    const createButton = page.locator('button', { hasText: 'Create Listing' });
    const [response] = await Promise.all([
      page.waitForResponse(
        (resp) =>
          resp.url().includes('/commutes') &&
          resp.request().method() === 'POST',
      ),
      createButton.click(),
    ]);

    const responseBody = await response.json();
    expect(responseBody).toEqual(expect.objectContaining({ success: true }));

    await expect(
      page.locator(`text=${Notifications.COMMUTE.CREATE_SUCCESS}`),
    ).toBeVisible();
    await page.waitForURL('**/dashboard');
    await expect(page).toHaveURL(/\/dashboard/);
  });
});

function getNextWeekdayDay(): number {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  while (d.getDay() === 6 || d.getDay() === 0) {
    d.setDate(d.getDate() + 1);
  }
  return d.getDate();
}

function getHourOneHourFromNow(): string {
  const d = new Date();
  d.setHours(d.getHours() + 1);
  let h = d.getHours() % 12;
  if (h === 0) h = 12;
  return h.toString().padStart(2, '0');
}
