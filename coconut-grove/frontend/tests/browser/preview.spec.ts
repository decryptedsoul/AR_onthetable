import {expect, test} from '@playwright/test';

test('unavailable dishes never open the sample or request an arbitrary model', async ({page}) => {
  await page.goto('/preview?dish=unlisted');
  await expect(page.locator('.dish-view model-viewer')).toHaveJSProperty('src','/models/chicken-jalapeno-burger.glb');
  await expect(page.getByRole('heading',{level:1})).toHaveText('Chicken Jalapeno Burger');
});

test('a failed download leaves a still preview and a working dish selector', async ({page}) => {
  await page.route('**/models/*.glb', route => route.abort());
  await page.goto('/preview?dish=cg-appetizers-fries');
  await expect(page.getByRole('button',{name:'Retry 3D'})).toBeVisible({timeout:15000});
  await expect(page.getByRole('img',{name:'Fries',exact:true})).toBeVisible();
  await page.getByRole('button',{name:'Next dish'}).click();
  await expect(page.getByRole('heading',{level:1})).toHaveText('Vegetable Fried Rice');
});
