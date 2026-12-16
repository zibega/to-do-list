import { expect, test } from '@playwright/test';

const corsHeaders = {
  'access-control-allow-origin': 'http://localhost:3000',
  'access-control-allow-credentials': 'true',
  'access-control-allow-methods': 'GET,POST,PATCH,DELETE,OPTIONS',
  'access-control-allow-headers': 'Content-Type',
};

const mockUser = {
  id: 'user-1',
  email: null,
  username: 'roman',
  role: 'user',
  createdAt: '2026-12-09T19:27:14.586Z',
};

test('opens project board, toggles subbar and syncs search filter with URL', async ({ page }) => {
  await page.route('**/api/v1/**', async (route) => {
    const request = route.request();

    if (request.method() === 'OPTIONS') {
      return route.fulfill({ status: 204, headers: corsHeaders });
    }

    const url = request.url();

    if (url.endsWith('/auth/me')) {
      return route.fulfill({ status: 200, headers: corsHeaders, json: mockUser });
    }

    if (url.includes('/sections')) {
      return route.fulfill({
        status: 200,
        headers: corsHeaders,
        json: {
          results: [
            { id: 'sec-1', name: 'To do', section_order: 1 },
            { id: 'sec-2', name: 'Done', section_order: 2 },
          ],
        },
      });
    }

    if (url.includes('/tasks')) {
      return route.fulfill({
        status: 200,
        headers: corsHeaders,
        json: {
          results: [
            {
              id: 't-1',
              section_id: 'sec-1',
              content: 'Design home page',
              description: 'Prepare Figma layout',
              labels: ['Design'],
              priority: 2,
              due: { date: '2026-12-20' },
              added_at: '2026-12-10T10:00:00Z',
            },
            {
              id: 't-2',
              section_id: 'sec-2',
              content: 'Write E2E tests',
              description: 'Cover auth and board',
              labels: ['QA'],
              priority: 3,
              due: { date: '2026-12-21' },
              added_at: '2026-12-10T11:00:00Z',
            },
          ],
        },
      });
    }

    if (url.includes('/projects')) {
      return route.fulfill({
        status: 200,
        headers: corsHeaders,
        json: { results: [{ id: 'proj-1', name: 'Demo Project' }] },
      });
    }

    return route.fulfill({ status: 200, headers: corsHeaders, json: {} });
  });

  await page.goto('/projects');
  await expect(page.getByText('Demo Project')).toBeVisible();
  await expect(page.getByRole('heading', { level: 1 })).toHaveCount(0);

  await page.getByRole('button', { name: 'Open board' }).click();
  await expect(page).toHaveURL(/\/projects\/proj-1$/);
  await expect(page.getByRole('heading', { level: 1, name: 'Demo Project' })).toBeVisible();

  await expect(page.getByText('Design home page')).toBeVisible();
  await expect(page.getByText('Write E2E tests')).toBeVisible();

  await page.getByPlaceholder('Search Items').fill('Design');
  await expect(page).toHaveURL(/search=Design/);
  await expect(page.getByText('Design home page')).toBeVisible();
  await expect(page.getByText('Write E2E tests')).toBeHidden();

  await page.getByRole('button', { name: 'Reset' }).click();
  await expect(page).toHaveURL(/\/projects\/proj-1$/);
  await expect(page.getByText('Write E2E tests')).toBeVisible();
});
