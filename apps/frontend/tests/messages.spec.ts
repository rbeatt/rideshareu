import { expect, test } from '@playwright/test';
import { screenshotOnFailure } from './test-utils';

test.afterEach(async ({ page }, testInfo) => {
  await screenshotOnFailure(page, testInfo);
});

test.describe('Messages Page', () => {
  test('displays "no conversations" message when there are no conversations', async ({
    page,
  }) => {
    await page.route('**/chat/conversations?*', (route) => {
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          data: [],
          meta: { page: 1, limit: 15, total: 0 },
        }),
      });
    });

    await page.route('**/profile/view/*', (route) => {
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          firstName: 'Test',
          lastName: 'User',
          avatar: '/avatar.png',
        }),
      });
    });

    await page.goto('/messages');

    const noConversations = page.locator('#no-conversations');
    await expect(noConversations).toBeVisible();
    await expect(noConversations.locator('h3')).toHaveText(
      'No conversations yet',
    );
  });

  test('allows user to click into a conversation and send a message', async ({
    page,
  }) => {
    const conversationId = 'conv1';
    const currentUserId = 'user1';

    await page.route('**/chat/conversations?*', (route) => {
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          data: [
            {
              id: conversationId,
              user1Id: currentUserId,
              user2Id: 'user2',
              createdAt: new Date().toISOString(),
              commute: {
                startLocation: 'Location A',
                endLocation: 'Location B',
                status: 'ONGOING',
              },
              latestMessage: {
                id: 'm1',
                content: 'Hello there!',
                createdAt: new Date().toISOString(),
                senderId: 'user2',
              },
            },
          ],
          meta: { page: 1, limit: 15, total: 1 },
        }),
      });
    });

    await page.route('**/profile/view/*', (route) => {
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          firstName: 'Jane',
          lastName: 'Doe',
          avatar: '/avatar.png',
        }),
      });
    });

    await page.route(
      `**/chat/conversations/${conversationId}/messages?*`,
      (route) => {
        route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({
            data: [
              {
                id: 'm1',
                content: 'Hello there!',
                createdAt: new Date().toISOString(),
                senderId: 'user2',
              },
            ],
            meta: { page: 1, limit: 15, total: 1 },
          }),
        });
      },
    );

    await page.goto('/messages');

    const conversationItem = page.locator(
      `#conversation-item-${conversationId}`,
    );
    await expect(conversationItem).toBeVisible();

    await conversationItem.click();

    const conversationHeader = page.locator('#conversation-header');
    await expect(conversationHeader).toBeVisible();

    const messageInput = page.locator('#message-input-field');
    await messageInput.fill('Test message');

    const sendButton = page.locator('#send-message-button');
    await sendButton.click();

    await expect(messageInput).toHaveValue('');
  });
});
