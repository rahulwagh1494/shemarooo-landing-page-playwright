
import { test, expect } from '@playwright/test';

test('First Playwright Test', async ({ page }) => {

    await page.goto(
  'https://d1f7nxky0dzhxs.cloudfront.net/hot-movies-01');

   await expect(page).toHaveTitle('Shemaroo Entertainment Limited');

    console.log('Hot Movies landing page opened successfully');

});
