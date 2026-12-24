import { test, expect } from '@playwright/test';
import { topics } from '../src/topics';

test('key German UI labels keep readable separators on desktop and mobile widths', async ({ page }) => {
  for (const width of [1440, 500, 390]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/?view=home');
    if (width === 1440) await expect(page.locator('.sidebar-progress small')).toHaveText(/\d+ von \d+ verfügbaren Artikeln abgeschlossen/);

    await page.goto('/?view=topic&topic=bildung');
    await expect(page.locator('.topic-priority-panel')).toContainText(/Sehr hohe Priorität\s+Kinder,/);

    await page.goto('/?view=article&topic=bildung&article=0');
    await expect(page.locator('.back-link')).toContainText('Zurück zu Bildung & Erziehung');
    if (width <= 500) await expect(page.locator('.mobile-reader-toolbar span')).toHaveText('Artikel 01 von 3');
    await expect(page.locator('.article-meta-line')).toContainText(/Artikel 01 von 3/);
    if (width === 1440) await expect(page.locator('.article-reading-chip strong')).toHaveText('10 Min.');
  }
});

for (const topic of topics) {
  test('generated article intro is grammatical for ' + topic.id, async ({ page }) => {
    await page.goto('/?view=article&topic=' + topic.id + '&article=0');
    const introduction = page.locator('.article-heading p');
    if (topic.id === 'digital') {
      // This topic has a hand-authored introduction and must retain its specific wording.
      await expect(introduction).toHaveText(
        'Digitale Technologien erleichtern zahlreiche Abläufe – zugleich verändern sie, wie wir arbeiten, lernen, kommunizieren und am gesellschaftlichen Leben teilnehmen.',
      );
    } else {
      await expect(introduction).toHaveText(
        /^Der Beitrag beleuchtet zentrale Fragen rund um das Thema „.+“ und ordnet unterschiedliche Perspektiven sowie gesellschaftliche Auswirkungen kritisch ein\.$/,
      );
    }
    await expect(introduction).not.toContainText('Eine differenzierte Analyse von');
  });
}
