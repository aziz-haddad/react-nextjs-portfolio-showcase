import { expect, test } from '@playwright/test';

const sections = ['Films', 'People', 'Planets', 'Starships', 'Species', 'Vehicles'];

test.describe('home page', () => {
  test('shows a tile for every section', async ({ page }) => {
    await page.goto('/');

    await expect(page).toHaveTitle('Star Wars Explorer');
    await expect(
      page.getByRole('heading', { level: 1, name: 'Welcome to the Star Wars database' })
    ).toBeVisible();

    const main = page.getByRole('main');
    for (const section of sections) {
      await expect(main.getByRole('link', { name: section })).toHaveAttribute(
        'href',
        `/${section.toLowerCase()}`
      );
    }
  });

  test('navigates to a section from its tile', async ({ page }) => {
    await page.goto('/');

    await page.getByRole('main').getByRole('link', { name: 'Planets' }).click();

    await expect(page).toHaveURL('/planets');
    await expect(page.getByRole('heading', { level: 1, name: 'Planets' })).toBeVisible();
  });
});

test.describe('sidebar', () => {
  test.skip(({ isMobile }) => isMobile, 'The sidebar collapses to icons on small screens');

  test('navigates between sections and highlights the active one', async ({ page }) => {
    await page.goto('/');
    const nav = page.getByRole('navigation', { name: 'Main navigation' });

    await nav.getByRole('link', { name: 'Starships' }).click();
    await expect(page).toHaveURL('/starships');
    await expect(page.getByRole('heading', { level: 1, name: 'Starships' })).toBeVisible();
    await expect(nav.getByRole('menuitem', { name: /starships/i })).toHaveClass(
      /ant-menu-item-selected/
    );

    await nav.getByRole('link', { name: 'Home' }).click();
    await expect(page).toHaveURL('/');
  });
});

test.describe('not found', () => {
  test('renders the 404 page for unknown routes', async ({ page }) => {
    const response = await page.goto('/death-star-plans');

    expect(response?.status()).toBe(404);
    await expect(page.getByText("These aren't the droids you're looking for.")).toBeVisible();

    await page.getByRole('link', { name: 'Home page' }).click();
    await expect(page).toHaveURL('/');
  });

  test('renders the 404 page for unknown resource ids', async ({ page }) => {
    const response = await page.goto('/people/999');

    expect(response?.status()).toBe(404);
    await expect(page.getByText("These aren't the droids you're looking for.")).toBeVisible();
  });
});
