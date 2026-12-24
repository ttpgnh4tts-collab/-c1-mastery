import { test, expect } from '@playwright/test';

test('article tutor renders structured Arabic and German AI answers safely', async ({ page }) => {
  await page.route('**/api/ai', route => route.fulfill({
    status: 200,
    contentType: 'application/json',
    body: JSON.stringify({ answer: [
      '### الفكرة الرئيسية',
      '',
      'يركز النص على **المسؤولية الرقمية**.',
      '',
      '### Beispiel auf Deutsch',
      '',
      '- Die Gesellschaft trägt Verantwortung.',
      '- Kritisches Denken ist wichtig.',
      '',
      '<img src=x onerror=alert(1)>'
    ].join('\n') }),
  }));

  await page.goto('/?view=article&topic=digital&article=0');
  const tutor = page.locator('.article-tutor');
  await tutor.getByRole('button', { name: /KI-Lernbegleitung/ }).click();
  await tutor.getByLabel('Was möchtest du über den Artikel wissen?').fill('Was ist die Hauptidee?');
  await tutor.getByRole('button', { name: 'Frage stellen' }).click();

  const answer = tutor.locator('.ai-answer');
  await expect(answer.getByRole('heading', { name: 'الفكرة الرئيسية' })).toBeVisible();
  await expect(answer.locator('p strong')).toHaveText('المسؤولية الرقمية');
  await expect(answer.locator('ul li')).toHaveCount(2);
  await expect(answer.locator('h5[dir="ltr"]')).toContainText('Beispiel auf Deutsch');
  await expect(answer.locator('p').last()).toHaveText('<img src=x onerror=alert(1)>');
  await expect(answer.locator('p').last()).toHaveAttribute('dir', 'ltr');
  await expect(answer.locator('img')).toHaveCount(0);
});

test('AI answer surface remains within a narrow mobile viewport', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.route('**/api/ai', route => route.fulfill({
    status: 200,
    contentType: 'application/json',
    body: JSON.stringify({ answer: '### شرح\n\nهذا شرح عربي طويل ومفصل.\n\n- نقطة أولى\n- نقطة ثانية\n\n### Erklärung\n\nDie gesellschaftliche Verantwortung ist entscheidend.' }),
  }));
  await page.goto('/?view=article&topic=digital&article=0');
  const tutor = page.locator('.article-tutor');
  await tutor.getByRole('button', { name: /KI-Lernbegleitung/ }).click();
  await tutor.getByLabel('Was möchtest du über den Artikel wissen?').fill('Erkläre die Aussage.');
  await tutor.getByRole('button', { name: 'Frage stellen' }).click();
  await expect(tutor.locator('.ai-answer')).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
});
