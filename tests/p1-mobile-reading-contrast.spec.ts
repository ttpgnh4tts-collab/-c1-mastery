import { test, expect } from '@playwright/test';

test('mobile primary navigation keeps visible labels beneath icons', async ({ page }) => {
  for (const width of [390, 500]) {
    await page.setViewportSize({ width, height: 844 });
    await page.goto('/?view=home');
    const navigation = page.getByRole('navigation', { name: 'Hauptnavigation' }).last();
    for (const label of ['Dashboard', 'Themen', 'Wörter', 'Redemittel']) {
      await expect(navigation.getByRole('button', { name: new RegExp(label) })).toBeVisible();
    }
    const dashboard = navigation.getByRole('button', { name: /Dashboard/ });
    await expect(dashboard).toHaveCSS('flex-direction', 'column');
    await expect(dashboard).toHaveCSS('font-size', '9px');
  }
});

test('article reading surface uses comfortable line spacing and clear secondary text', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/?view=article&topic=digital&article=0');
  const section = page.locator('.reading-section').first();
  await expect(section).toBeVisible();
  const maxWidth = await section.evaluate(element => getComputedStyle(element).maxWidth);\n  expect(Number.parseFloat(maxWidth)).toBeGreaterThan(0);\n  expect(Number.parseFloat(maxWidth)).toBeLessThan(800);
  await expect(section.locator('h2')).toHaveCSS('line-height', '1.35');
  const secondary = page.locator('.article-meta-line').first();
  await expect(secondary).toHaveCSS('color', 'rgb(102, 117, 104)');
});

test('mobile article reading remains single-column and keeps the reader tabs usable', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/?view=article&topic=digital&article=0');
  await expect(page.locator('.reading-layout')).toHaveCSS('display', 'block');
  await expect(page.locator('.mobile-reader-tabs')).toBeVisible();
  await expect(page.locator('.mobile-reader-tabs button')).toHaveCount(4);
  await expect(page.locator('.reading-card')).toBeVisible();
});
