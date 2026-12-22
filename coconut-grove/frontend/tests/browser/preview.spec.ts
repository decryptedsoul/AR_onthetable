import {expect, test} from '@playwright/test';

test('unavailable dishes show the menu and never request an arbitrary model', async ({page}) => {
  await page.goto('/preview?dish=unlisted');
  await expect(page.getByRole('heading',{level:1})).toHaveText('Coconut Grove menu');
  await expect(page.locator('.dish-view model-viewer')).toHaveCount(0);
});

test('a failed download leaves a still preview and a way back to the menu', async ({page}) => {
  await page.route('**/models/*.glb', route => route.abort());
  await page.goto('/preview?dish=cg-appetizers-fries');
  await expect(page.getByRole('button',{name:'Retry 3D'})).toBeVisible({timeout:15000});
  await expect(page.getByRole('img',{name:'Pommes Frites',exact:true})).toBeVisible();
  await page.getByRole('button',{name:'Explore more dishes'}).click();
  await page.getByRole('button',{name:'Explore Calabrian Chili Pomodoro'}).click();
  await expect(page.getByRole('heading',{level:1})).toHaveText('Calabrian Chili Pomodoro');
});
