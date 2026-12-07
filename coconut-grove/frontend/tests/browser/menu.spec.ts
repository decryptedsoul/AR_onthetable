import {expect, test} from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test('search, dish details and device favorites survive reload', async ({page}) => {
  await page.goto('/menu');
  await expect(page.getByText('166 dishes to explore', {exact: true})).toBeVisible();
  await page.getByRole('searchbox').fill('Butterfly Prawn');
  await expect(page.locator('.dish-card')).toHaveCount(1);
  await page.getByRole('button', {name: 'Save Butterfly Prawn', exact: true}).click();
  await page.reload();
  await page.getByRole('button', {name: 'Saved dishes (1)', exact: true}).click();
  await expect(page.locator('.dish-card')).toHaveCount(1);
  await page.getByRole('button', {name: 'Butterfly Prawn', exact: true}).click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await expect(page.getByRole('dialog').getByRole('heading', {name: 'Butterfly Prawn'})).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).not.toBeVisible();
});

test('menu has no automated WCAG AA violations or horizontal overflow', async ({page}) => {
  await page.goto('/menu');
  await expect(page.getByText('166 dishes to explore', {exact: true})).toBeVisible();
  const results = await new AxeBuilder({page}).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze();
  expect(results.violations).toEqual([]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});
