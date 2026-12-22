import {expect, test} from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test('only the five scans are selectable and the choice survives reload', async ({page}) => {
  await page.goto('/menu?table=12');
  const choices = page.getByRole('navigation').getByRole('button');
  await expect(choices).toHaveCount(5);
  const viewer = page.locator('.dish-view model-viewer');
  for (const [name, file] of [
    ['Chicken Jalapeno Burger','chicken-jalapeno-burger'],
    ['Penne Arrabbiata','penne-arrabbiata'],
    ['Fries','fries'],
    ['Vegetable Fried Rice','vegetable-fried-rice'],
    ['Chicken Strips','chicken-strips'],
  ]) {
    await page.getByRole('button',{name,exact:true}).click();
    await expect(page.getByRole('heading',{name})).toBeVisible();
    await expect(viewer).toHaveJSProperty('src','/models/'+file+'.glb');
    await expect(viewer).not.toHaveAttribute('ar');
  }
  await page.reload();
  await expect(page.getByRole('heading',{level:1})).toHaveText('Chicken Strips');
  await expect(page).toHaveURL(/table=12/);
  await page.getByRole('button',{name:'Next dish'}).click();
  await expect(page.getByRole('heading',{level:1})).toHaveText('Chicken Jalapeno Burger');
  await page.getByRole('button',{name:'Previous dish'}).click();
  await expect(page.getByRole('heading',{level:1})).toHaveText('Chicken Strips');
});

test('menu has no automated WCAG AA violations or horizontal overflow', async ({page}) => {
  await page.goto('/');
  await expect(page.getByRole('heading',{level:1})).toBeVisible();
  const results = await new AxeBuilder({page}).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze();
  expect(results.violations).toEqual([]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test('Dine 3D story tells the problem and opens partner dishes in the viewer', async ({page}) => {
  await page.goto('/?table=12#about');
  await expect(page.locator('#about')).toBeFocused();
  await expect(page).toHaveTitle(/Dine 3D/);
  const story = page.locator('#about');
  await expect(story.getByRole('heading',{name:'See your food before you order it.'})).toBeAttached();
  await expect(story.locator('.qa li')).toHaveCount(4);
  await expect(story.getByText('Eman Khalid')).toBeAttached();
  await expect(page.locator('body')).not.toContainText(/\bAR\b|augmented|AR on the Table/i);
  await story.getByRole('button',{name:'Open Fries in 3D'}).click();
  await expect(page.locator('#demo')).toBeFocused();
  await expect(page.locator('h1')).toHaveText('Fries');
  await expect(page).toHaveURL(/table=12.*fries/);
  await page.getByRole('button',{name:'Text menu'}).click();
  await expect(page.locator('.dish-view model-viewer')).toHaveCount(0);
  await expect(page.locator('.dish-picker')).toBeHidden();
  await page.locator('.paper-menu button').filter({hasText:'Penne'}).click();
  await expect(page.locator('h1')).toHaveText('Penne Arrabbiata');
  await page.getByRole('link',{name:'How it works'}).click();
  await page.getByRole('button',{name:'Back to the 3D menu'}).click();
  await expect(page.locator('h1')).toHaveText('Chicken Jalapeno Burger');
  await expect(page).toHaveURL(/table=12/);
});

test('reduced motion shows the whole story without pinning', async ({page}) => {
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.goto('/#about');
  await expect(page.locator('#about')).not.toHaveAttribute('data-live');
  for (const answer of await page.locator('.qa .answer').all()) await expect(answer).toBeVisible();
});
