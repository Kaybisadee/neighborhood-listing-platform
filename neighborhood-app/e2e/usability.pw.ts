import { test, expect } from '@playwright/test';

test('Gate 6: Property listing browsing', async ({ page }) => {
  const response = await page.goto('/');

  expect(response?.status()).toBe(200);

  await expect(
    page.getByText('Modern Downtown Apartment', { exact: true })
  ).toBeVisible();

  await expect(
    page.getByText('Downtown Los Angeles', { exact: true }).first()
  ).toBeVisible();

  await expect(
    page.getByText('2 Bedrooms', { exact: true }).first()
  ).toBeVisible();

  await expect(
    page.getByText('$1,850/month', { exact: true }).first()
  ).toBeVisible();

  console.log('Property listing browsing test PASSED');
});