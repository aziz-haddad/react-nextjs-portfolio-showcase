import { expect, test } from '@playwright/test';

test.describe('accessibility basics', () => {
  for (const path of ['/', '/films', '/people/1']) {
    test(`${path} has a single h1, a main landmark and a lang attribute`, async ({ page }) => {
      await page.goto(path);

      await expect(page.locator('html')).toHaveAttribute('lang', 'en');
      await expect(page.getByRole('main')).toBeVisible();
      await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1);
    });
  }

  test('home tiles are reachable by keyboard', async ({ page, isMobile }) => {
    test.skip(isMobile, 'Keyboard navigation is a desktop concern');
    await page.goto('/');

    const filmsTile = page.getByRole('main').getByRole('link', { name: 'Films' });
    for (
      let i = 0;
      i < 20 && !(await filmsTile.evaluate((el) => el === document.activeElement));
      i++
    ) {
      await page.keyboard.press('Tab');
    }

    await expect(filmsTile).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL('/films');
  });
});
