import { expect, test } from '@playwright/test';

test.describe('films', () => {
  test('lists films and opens a detail page with related resources', async ({ page }) => {
    await page.goto('/films');

    await expect(page).toHaveTitle('Films | Star Wars Explorer');
    await expect(page.getByRole('row')).toHaveCount(3); // header + 2 films

    await page.getByRole('link', { name: 'A New Hope' }).click();

    await expect(page).toHaveURL('/films/1');
    await expect(page).toHaveTitle('A New Hope | Star Wars Explorer');
    await expect(page.getByRole('heading', { level: 1, name: 'A New Hope' })).toBeVisible();
    await expect(page.getByText('George Lucas')).toBeVisible();
    await expect(page.getByText('25.05.1977')).toBeVisible();
    await expect(page.getByRole('link', { name: 'Luke Skywalker' })).toBeVisible();
  });

  test('sorts films by episode', async ({ page }) => {
    await page.goto('/films');
    const firstCell = page.getByRole('row').nth(1).getByRole('cell').first();

    await expect(firstCell).toHaveText('A New Hope');
    await page.getByRole('columnheader', { name: /episode/i }).click();
    await expect(firstCell).toHaveText('The Empire Strikes Back');
  });
});

test.describe('cross-resource navigation', () => {
  test('follows links from a character to their homeworld and back', async ({ page }) => {
    await page.goto('/people/1');

    await expect(page.getByRole('heading', { level: 1, name: 'Luke Skywalker' })).toBeVisible();

    await page.getByRole('link', { name: 'Tatooine' }).click();
    await expect(page).toHaveURL('/planets/1');
    await expect(page.getByRole('heading', { level: 1, name: 'Tatooine' })).toBeVisible();

    await page.getByRole('link', { name: 'Luke Skywalker' }).click();
    await expect(page).toHaveURL('/people/1');
  });

  test('breadcrumbs lead back to the list and home', async ({ page }) => {
    await page.goto('/starships/12');

    await page.getByRole('main').getByRole('link', { name: 'Starships' }).click();
    await expect(page).toHaveURL('/starships');
    await expect(page.getByRole('link', { name: 'X-wing' })).toBeVisible();

    await page.getByRole('main').getByRole('link', { name: 'Home' }).click();
    await expect(page).toHaveURL('/');
  });
});

test.describe('server rendering', () => {
  test('detail pages are server-rendered with data (no client fetch needed)', async ({
    browser,
  }) => {
    const context = await browser.newContext({ javaScriptEnabled: false });
    const page = await context.newPage();

    await page.goto('/planets/1');

    await expect(page.getByRole('heading', { level: 1, name: 'Tatooine' })).toBeVisible();
    await context.close();
  });

  test('list pages are server-rendered with data', async ({ browser }) => {
    const context = await browser.newContext({ javaScriptEnabled: false });
    const page = await context.newPage();

    await page.goto('/vehicles');

    await expect(page.getByText('Sand Crawler')).toBeVisible();
    await context.close();
  });
});
