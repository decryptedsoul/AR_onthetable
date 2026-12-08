import {expect, test} from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test('staff sign-in is accessible and rejects invalid credentials without exposing a catalog', async ({page}) => {
  await page.route('https://auth-fixture.example/auth/v1/token?grant_type=password', route => route.fulfill({
    status: 400, contentType: 'application/json', body: JSON.stringify({error: 'invalid_credentials', error_description: 'Invalid credentials'}),
  }));
  await page.goto('/staff');
  await expect(page.getByRole('heading', {name: 'Staff sign in'})).toBeVisible();
  const audit = await new AxeBuilder({page}).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze();
  expect(audit.violations).toEqual([]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.screenshot({path: test.info().outputPath('staff-sign-in.png')});
  await page.getByLabel('Email', {exact: true}).fill('fixture@example.com');
  await page.getByLabel('Password', {exact: true}).fill('not-a-real-password');
  await page.getByRole('button', {name: 'Sign in', exact: true}).click();
  await expect(page.getByRole('status')).toContainText('Sign-in failed.');
  await expect(page.getByRole('heading', {name: 'Restaurant settings'})).not.toBeVisible();
});
