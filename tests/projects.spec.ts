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

test('creates, edits and deletes projects', async ({ page }) => {
  let projects = [{ id: 'proj-1', name: 'Demo Project' }];

  await page.route('**/api/v1/**', async (route) => {
    const request = route.request();
    if (request.method() === 'OPTIONS') {
      return route.fulfill({ status: 204, headers: corsHeaders });
    }

    const url = request.url();
    const method = request.method();

    if (url.endsWith('/auth/me')) {
      return route.fulfill({ status: 200, headers: corsHeaders, json: mockUser });
    }

    if (url.endsWith('/projects') && method === 'GET') {
      return route.fulfill({ status: 200, headers: corsHeaders, json: { results: projects } });
    }

    if (url.endsWith('/projects') && method === 'POST') {
      const body = request.postDataJSON() as { name: string };
      const created = { id: 'proj-2', name: body.name };
      projects = [...projects, created];
      return route.fulfill({ status: 200, headers: corsHeaders, json: created });
    }

    if (url.includes('/projects/') && method === 'POST') {
      const id = url.split('/projects/')[1];
      const body = request.postDataJSON() as { name: string };
      projects = projects.map((p) => (p.id === id ? { ...p, name: body.name } : p));
      return route.fulfill({ status: 200, headers: corsHeaders, json: { id, name: body.name } });
    }

    if (url.includes('/projects/') && method === 'DELETE') {
      const id = url.split('/projects/')[1];
      projects = projects.filter((p) => p.id !== id);
      return route.fulfill({ status: 200, headers: corsHeaders, json: {} });
    }

    return route.fulfill({ status: 200, headers: corsHeaders, json: { results: [] } });
  });

  await page.goto('/projects');
  await expect(page.getByText('Demo Project')).toBeVisible();

  await page.getByRole('button', { name: '+ Новый проект' }).click();
  await page.getByLabel('Project name').fill('Marketing');
  await page.getByRole('button', { name: 'Create' }).click();
  await expect(page.getByText('Marketing')).toBeVisible();

  await page.getByRole('button', { name: 'Edit' }).nth(1).click();
  await page.getByLabel('Project name').fill('Marketing v2');
  await page.getByRole('button', { name: 'Save' }).click();
  await expect(page.getByText('Marketing v2')).toBeVisible();

  await page.getByRole('button', { name: 'Edit' }).nth(1).click();
  await page.getByRole('button', { name: 'Delete' }).click();
  await page.getByRole('button', { name: 'Удалить' }).click();
  await expect(page.getByText('Marketing v2', { exact: true })).toBeHidden();
});
