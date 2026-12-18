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

test('handles invalid credentials, login, reload, profile page and logout', async ({ page }) => {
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
      const body = request.postDataJSON() as { username: string; password: string };
      if (body.password !== 'secret123') {
        return route.fulfill({
          status: 401,
          headers: corsHeaders,
          json: { message: 'Unauthorized' },
        });
      }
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

  await page.getByLabel('Login').fill('roman');
  await page.getByLabel('Password').fill('wrongpass');
  await page.getByRole('button', { name: 'Login' }).click();
  await expect(page.getByText('Invalid login or password')).toBeVisible();

  await page.getByLabel('Password').fill('secret123');
  await page.getByRole('button', { name: 'Login' }).click();

  await expect(page).toHaveURL(/\/projects$/);
  await expect(page.getByText('Demo Project')).toBeVisible();

  await page.reload();
  await expect(page).toHaveURL(/\/projects$/);

  await page.getByRole('link', { name: 'User' }).click();
  await expect(page).toHaveURL(/\/user$/);
  await expect(page.getByRole('heading', { name: 'roman' })).toBeVisible();
  await expect(page.getByText('No email')).toBeVisible();

  await page.getByRole('main').getByRole('button', { name: 'Logout' }).click();
  await expect(page).toHaveURL(/\/login$/);
});
