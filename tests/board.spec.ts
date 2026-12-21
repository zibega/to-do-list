import { expect, test } from '@playwright/test';
import type { TodoistTask } from '../src/api/todoistApi';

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

test('manages columns, tasks, filters and URL query params on project board', async ({ page }) => {
  let sections = [
    { id: 'sec-1', name: 'To do', section_order: 1 },
    { id: 'sec-2', name: 'Done', section_order: 2 },
  ];

  let tasks: TodoistTask[] = [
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
  ];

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

    if (url.includes('/projects')) {
      return route.fulfill({
        status: 200,
        headers: corsHeaders,
        json: { results: [{ id: 'proj-1', name: 'Demo Project' }] },
      });
    }

    if (url.includes('/sections') && method === 'GET') {
      return route.fulfill({ status: 200, headers: corsHeaders, json: { results: sections } });
    }

    if (url.endsWith('/sections') && method === 'POST') {
      const body = request.postDataJSON() as { name: string };
      const created = { id: 'sec-3', name: body.name, section_order: 3 };
      sections = [...sections, created];
      return route.fulfill({ status: 200, headers: corsHeaders, json: created });
    }

    if (url.includes('/sections/') && method === 'POST') {
      const id = url.split('/sections/')[1];
      const body = request.postDataJSON() as { name: string };
      sections = sections.map((s) => (s.id === id ? { ...s, name: body.name } : s));
      const updated = sections.find((s) => s.id === id);
      return route.fulfill({ status: 200, headers: corsHeaders, json: updated });
    }

    if (url.includes('/sections/') && method === 'DELETE') {
      const id = url.split('/sections/')[1];
      sections = sections.filter((s) => s.id !== id);
      tasks = tasks.filter((t) => t.section_id !== id);
      return route.fulfill({ status: 200, headers: corsHeaders, json: {} });
    }

    if (url.includes('/tasks') && method === 'GET') {
      return route.fulfill({ status: 200, headers: corsHeaders, json: { results: tasks } });
    }

    if (url.endsWith('/tasks') && method === 'POST') {
      const body = request.postDataJSON() as {
        content: string;
        description?: string;
        section_id?: string;
        labels?: string[];
        priority?: number;
        due_date?: string;
      };
      const created = {
        id: 't-3',
        section_id: body.section_id ?? 'sec-1',
        content: body.content,
        description: body.description ?? '',
        labels: body.labels ?? [],
        priority: body.priority ?? 2,
        due: body.due_date ? { date: body.due_date } : null,
        added_at: '2026-12-17T10:00:00Z',
      };
      tasks = [...tasks, created];
      return route.fulfill({ status: 200, headers: corsHeaders, json: created });
    }

    if (url.endsWith('/move') && method === 'POST') {
      const id = url.split('/tasks/')[1].replace('/move', '');
      const body = request.postDataJSON() as { section_id: string };
      tasks = tasks.map((t) => (t.id === id ? { ...t, section_id: body.section_id } : t));
      return route.fulfill({ status: 200, headers: corsHeaders, json: {} });
    }

    if (url.includes('/tasks/') && method === 'POST') {
      const id = url.split('/tasks/')[1];
      const body = request.postDataJSON() as {
        content?: string;
        description?: string;
        labels?: string[];
        priority?: number;
        due_date?: string;
      };
      tasks = tasks.map((t) =>
        t.id === id
          ? {
              ...t,
              content: body.content ?? t.content,
              description: body.description ?? t.description,
              labels: body.labels ?? t.labels,
              priority: body.priority ?? t.priority,
              due: body.due_date ? { date: body.due_date } : t.due,
            }
          : t,
      );
      const updated = tasks.find((t) => t.id === id);
      return route.fulfill({ status: 200, headers: corsHeaders, json: updated });
    }

    if (url.includes('/tasks/') && method === 'DELETE') {
      const id = url.split('/tasks/')[1];
      tasks = tasks.filter((t) => t.id !== id);
      return route.fulfill({ status: 200, headers: corsHeaders, json: {} });
    }

    return route.fulfill({ status: 200, headers: corsHeaders, json: {} });
  });

  await page.goto('/projects');
  await expect(page.getByRole('heading', { level: 1 })).toHaveCount(0);

  await page.getByRole('button', { name: 'Open board' }).click();
  await expect(page).toHaveURL(/\/projects\/proj-1$/);
  await expect(page.getByRole('heading', { level: 1, name: 'Demo Project' })).toBeVisible();

  await page.getByRole('button', { name: '+ Add column' }).click();
  await page.getByLabel('Column name').fill('Blocked');
  await page.getByRole('button', { name: 'Create' }).click();
  await expect(page.getByRole('heading', { name: 'Blocked' })).toBeVisible();

  await page.getByTitle('Column options').nth(2).click();
  await page.getByRole('button', { name: 'Edit' }).click();
  await page.getByLabel('Column name').fill('On Hold');
  await page.getByRole('button', { name: 'Save' }).click();
  await expect(page.getByRole('heading', { name: 'On Hold' })).toBeVisible();

  await page.getByTitle('Add to On Hold').click();
  await page.getByLabel('Title').fill('Check API');
  await page.getByLabel('Description').fill('Verify endpoints');
  await page.getByLabel('Date').click();
  await page.getByRole('button', { name: '15' }).click();
  await page.getByRole('button', { name: 'Create' }).click();
  await expect(page.getByText('Check API')).toBeVisible();

  await page.getByText('Check API').click();
  await expect(page).toHaveURL(/task=t-3/);
  await page.getByLabel('Column').selectOption('sec-2');
  await page.getByRole('button', { name: 'Save' }).click();
  await expect(page).toHaveURL(/\/projects\/proj-1$/);

  await page.getByPlaceholder('Search Items').fill('Design');
  await page.getByLabel('Status filter').selectOption('done');
  await expect(page).toHaveURL(/search=Design/);
  await expect(page).toHaveURL(/status=done/);
  await expect(page.getByText('Design home page')).toBeVisible();
  await expect(page.getByText('Write E2E tests')).toBeHidden();

  await page.getByRole('button', { name: 'Reset' }).click();
  await expect(page.getByText('Write E2E tests')).toBeVisible();

  await page.getByText('Check API').click();
  await page.getByRole('button', { name: 'Delete' }).click();
  await page.getByRole('button', { name: 'Удалить' }).click();
  await expect(page.getByRole('heading', { name: 'Check API' })).toBeHidden();

  await page.getByTitle('Column options').nth(2).click();
  await page.getByRole('button', { name: 'Delete' }).click();
  await page.getByRole('button', { name: 'Удалить' }).click();
  await expect(page.getByRole('heading', { name: 'On Hold' })).toBeHidden();
});
