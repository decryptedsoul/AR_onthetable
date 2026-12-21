import {expect, test} from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test('only the four scans are selectable and the choice survives reload', async ({page}) => {
  await page.goto('/menu?table=12');
  const choices = page.getByRole('navigation').getByRole('button');
  await expect(choices).toHaveCount(4);
  const viewer = page.locator('model-viewer');
  for (const [name, file] of [
    ['Chicken Jalapeno Burger','chicken-jalapeno-burger'],
    ['Penne Arrabbiata','penne-arrabbiata'],
    ['Fries','fries'],
    ['Vegetable Fried Rice','vegetable-fried-rice'],
  ]) {
    await page.getByRole('button',{name,exact:true}).click();
    await expect(page.getByRole('heading',{name})).toBeVisible();
    await expect(viewer).toHaveJSProperty('src','/models/'+file+'.glb');
    await expect(viewer).not.toHaveAttribute('ar');
  }
  await page.reload();
  await expect(page.getByRole('heading')).toHaveText('Vegetable Fried Rice');
  await expect(page).toHaveURL(/table=12/);
  await page.getByRole('button',{name:'Next dish'}).click();
  await expect(page.getByRole('heading')).toHaveText('Chicken Jalapeno Burger');
  await page.getByRole('button',{name:'Previous dish'}).click();
  await expect(page.getByRole('heading')).toHaveText('Vegetable Fried Rice');
});

test('menu has no automated WCAG AA violations or horizontal overflow', async ({page}) => {
  await page.goto('/');
  await expect(page.getByRole('heading')).toBeVisible();
  const results = await new AxeBuilder({page}).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze();
  expect(results.violations).toEqual([]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});
