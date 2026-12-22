import {expect, test} from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test('the menu lists five dishes and Explore opens each one with its details', async ({page}) => {
  await page.goto('/menu?table=12');
  await expect(page.getByRole('heading',{level:1})).toHaveText('Coconut Grove menu');
  await expect(page.locator('.menu-list li')).toHaveCount(5);
  const viewer = page.locator('.dish-view model-viewer');
  await expect(viewer).toHaveCount(0);
  for (const [name, file, price, allergen] of [
    ['Calabrian Chili Pomodoro','penne-arrabbiata','Rs 2,000','Gluten (wheat), milk (Parmesan).'],
    ['Heritage Grain & Harvest Risotto-Style Rice','vegetable-fried-rice','Rs 1,800','celery may be present in stock'],
    ['Crispy Chicken Goujons','chicken-strips','Rs 900','Gluten (wheat), eggs and milk.'],
    ['Pommes Frites','fries','Rs 300','Cross-contact may occur during frying.'],
    ['The Reserve Chuck Smash','chicken-jalapeno-burger','Rs 650','mustard (depending on sauce)'],
  ]) {
    await page.getByRole('button',{name:'Explore '+name,exact:true}).click();
    await expect(page.getByRole('heading',{level:1})).toHaveText(name);
    await expect(page.getByRole('heading',{level:1})).toBeFocused();
    await expect(viewer).toHaveJSProperty('src','/models/'+file+'.glb');
    await expect(viewer).not.toHaveAttribute('ar');
    await expect(page.locator('.dish-price')).toContainText(price);
    await expect(page.locator('.allergens')).toContainText(allergen);
    await page.getByRole('button',{name:'Explore more dishes'}).click();
    await expect(page.getByRole('heading',{level:1})).toHaveText('Coconut Grove menu');
  }
  await expect(page).toHaveURL(/table=12/);
  await page.getByRole('button',{name:'Explore Pommes Frites'}).click();
  await page.reload();
  await expect(page.getByRole('heading',{level:1})).toHaveText('Pommes Frites');
  await page.goBack();
  await expect(page.getByRole('heading',{level:1})).toHaveText('Coconut Grove menu');
});

test('menu has no automated WCAG AA violations or horizontal overflow', async ({page}) => {
  await page.goto('/');
  await expect(page.getByRole('heading',{level:1})).toBeVisible();
  // Reveal fades in the pitch below can be mid-transition; axe would read their half-transparent colours.
  await page.evaluate(async () => { await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))); await Promise.all(document.getAnimations().map(a => a.finished)); });
  const results = await new AxeBuilder({page}).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze();
  expect(results.violations).toEqual([]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.goto('/menu?dish=cg-appetizers-fries');
  await expect(page.getByRole('heading',{level:1})).toHaveText('Pommes Frites');
  // Reveal fades in the pitch below can be mid-transition; axe would read their half-transparent colours.
  await page.evaluate(async () => { await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))); await Promise.all(document.getAnimations().map(a => a.finished)); });
  expect((await new AxeBuilder({page}).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze()).violations).toEqual([]);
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
  await story.getByRole('button',{name:'Open Pommes Frites in 3D'}).click();
  await expect(page.getByRole('heading',{level:1})).toHaveText('Pommes Frites');
  await expect(page.getByRole('heading',{level:1})).toBeFocused();
  await expect(page).toHaveURL(/table=12.*fries/);
  await page.getByRole('link',{name:'How it works'}).click();
  await page.getByRole('button',{name:'Back to the menu'}).click();
  await expect(page.getByRole('heading',{level:1})).toHaveText('Coconut Grove menu');
  await expect(page).toHaveURL(/table=12/);
});

test('reduced motion shows the whole story without pinning', async ({page}) => {
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.goto('/#about');
  await expect(page.locator('#about')).not.toHaveAttribute('data-live');
  for (const answer of await page.locator('.qa .answer').all()) await expect(answer).toBeVisible();
});
