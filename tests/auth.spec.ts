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

test('redirects unauthenticated user, logs in, persists on reload and logs out', async ({
  page,
}) => {
  let isLoggedIn = false;

  await page.route('**/api/v1/**', async (route) => {
    const request = route.request();

    if (request.method() === 'OPTIONS') {
      return route.fulfill({ status: 204, headers: corsHeaders });
    }

    const url = request.url();

    if (url.endsWith('/auth/me')) {
      if (!isLoggedIn) {
        return route.fulfill({
          status: 401,
          headers: corsHeaders,
          json: { message: 'Unauthorized' },
        });
      }
      return route.fulfill({ status: 200, headers: corsHeaders, json: mockUser });
    }

    if (url.endsWith('/auth/sign-in')) {
      isLoggedIn = true;
      return route.fulfill({ status: 200, headers: corsHeaders, json: mockUser });
    }

    if (url.endsWith('/auth/sign-out')) {
      isLoggedIn = false;
      return route.fulfill({ status: 200, headers: corsHeaders, json: {} });
    }

    if (url.includes('/projects')) {
      return route.fulfill({
        status: 200,
        headers: corsHeaders,
        json: { results: [{ id: 'proj-1', name: 'Demo Project' }] },
      });
    }

    return route.fulfill({ status: 200, headers: corsHeaders, json: { results: [] } });
  });

  await page.goto('/projects');
  await expect(page).toHaveURL(/\/login$/);
  await expect(page.getByRole('heading', { name: 'Login' })).toBeVisible();

  await page.getByLabel('Login').fill('roman');
  await page.getByLabel('Password').fill('password');
  await page.getByRole('button', { name: 'Login' }).click();

  await expect(page).toHaveURL(/\/projects$/);
  await expect(page.getByText('Demo Project')).toBeVisible();

  await page.reload();
  await expect(page).toHaveURL(/\/projects$/);
  await expect(page.getByText('Demo Project')).toBeVisible();

  await page.getByRole('button', { name: 'Logout' }).click();
  await expect(page).toHaveURL(/\/login$/);
});
