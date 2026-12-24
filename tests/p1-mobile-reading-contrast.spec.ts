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

test('article reading surface uses comfortable line spacing and WCAG-compliant secondary text contrast', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/?view=article&topic=digital&article=0');
  const section = page.locator('.reading-section').first();
  await expect(section).toBeVisible();
  const maxWidth = await section.evaluate(element => getComputedStyle(element).maxWidth);
  expect(Number.parseFloat(maxWidth)).toBeGreaterThan(0);
  expect(Number.parseFloat(maxWidth)).toBeLessThan(800);
  const heading = section.locator('h2');
  const lineHeightRatio = await heading.evaluate(element => {
    const styles = getComputedStyle(element);
    return Number.parseFloat(styles.lineHeight) / Number.parseFloat(styles.fontSize);
  });
  expect(lineHeightRatio).toBeCloseTo(1.35, 2);

  // The metadata row is above and outside .reading-card. Its visible text
  // sits in individual .article-meta-line chips, so measure each chip against
  // its own computed background rather than assuming a card ancestor.
  const metadataChips = page.locator('.article-meta-line span');
  await expect(metadataChips.first()).toBeVisible();
  const minimumContrast = await metadataChips.evaluateAll(elements => {
    const parseRgb = (value: string) => {
      const match = value.match(/[\\d.]+/g);
      if (!match || match.length < 3) throw new Error(`Cannot parse computed color: ${value}`);
      return match.slice(0, 3).map(Number);
    };
    const luminance = (rgb: number[]) => {
      const channels = rgb.map(channel => {
        const value = channel / 255;
        return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
      });
      return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
    };
    return Math.min(...elements.map(element => {
      const styles = getComputedStyle(element);
      const foreground = luminance(parseRgb(styles.color));
      const background = luminance(parseRgb(styles.backgroundColor));
      const lighter = Math.max(foreground, background);
      const darker = Math.min(foreground, background);
      return (lighter + 0.05) / (darker + 0.05);
    }));
  });
  expect(minimumContrast).toBeGreaterThanOrEqual(4.5);
});

test('mobile article reading remains single-column and keeps the reader tabs usable', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/?view=article&topic=digital&article=0');
  await expect(page.locator('.reading-layout')).toHaveCSS('display', 'block');
  await expect(page.locator('.mobile-reader-tabs')).toBeVisible();
  await expect(page.locator('.mobile-reader-tabs button')).toHaveCount(4);
  await expect(page.locator('.reading-card')).toBeVisible();
});
