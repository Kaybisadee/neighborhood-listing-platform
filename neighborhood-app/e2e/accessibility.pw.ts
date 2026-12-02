import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test('Gate 5: Homepage accessibility', async ({ page }) => {
  await page.goto('/');

  const results = await new AxeBuilder({ page })
    .withTags([
      'wcag2a',
      'wcag2aa',
      'wcag21a',
      'wcag21aa'
    ])
    .analyze();

  console.log(
    'Accessibility violations:',
    results.violations.length
  );

  expect(results.violations).toEqual([]);
});