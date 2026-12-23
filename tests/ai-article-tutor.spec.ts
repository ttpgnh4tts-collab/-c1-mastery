import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const articleRoute = '/?view=article&topic=digital&article=0';

test('article tutor stays closed until requested and answers from the active article context', async ({ page }) => {
  const requests: Array<{ task?: string; message?: string; context?: string }> = [];
  await page.route('**/api/ai', async route => {
    requests.push(route.request().postDataJSON());
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({ answer: 'يركز المقال على الفرص والمخاطر، ويؤكد ضرورة إتاحة الخدمات للجميع.' }),
    });
  });

  const response = await page.goto(articleRoute, { waitUntil: 'domcontentloaded' });
  expect(response?.ok()).toBeTruthy();
  const tutor = page.locator('.article-tutor');
  await expect(tutor).toBeVisible();
  await expect(tutor.locator('#article-tutor-panel')).toHaveCount(0);
  expect(requests).toHaveLength(0);

  await tutor.getByRole('button', { name: /KI-Lernbegleitung/ }).click();
  await expect(tutor.locator('#article-tutor-panel')).toBeVisible();
  await tutor.getByLabel('Was möchtest du über den Artikel wissen?').fill('Welche Hauptthese vertritt der Text?');
  await tutor.getByRole('button', { name: 'Frage stellen' }).click();
  await expect(tutor.locator('.article-tutor-answer')).toContainText('يركز المقال');
  await expect.poll(() => requests.length).toBe(1);
  expect(requests[0].task).toBe('tutor');
  expect(requests[0].message).toContain('ausschließlich auf den bereitgestellten Artikeltext');
  expect(requests[0].context).toContain('ARTIKELTITEL: Wie verändert die Digitalisierung unseren Alltag?');
  expect(requests[0].context).toContain('ARTIKELTEXT:');
  expect(requests[0].context).toContain('unbestreitbarer Fortschritt');

  const accessibility = await new AxeBuilder({ page }).include('.article-tutor').analyze();
  expect(accessibility.violations).toEqual([]);
});

test('article tutor presents a recoverable error when the AI endpoint fails', async ({ page }) => {
  await page.route('**/api/ai', route => route.fulfill({
    status: 503,
    contentType: 'application/json',
    body: JSON.stringify({ error: 'خدمة الذكاء الاصطناعي غير مهيأة بعد.' }),
  }));
  await page.goto(articleRoute, { waitUntil: 'domcontentloaded' });
  const tutor = page.locator('.article-tutor');
  await tutor.getByRole('button', { name: /KI-Lernbegleitung/ }).click();
  await tutor.getByLabel('Was möchtest du über den Artikel wissen?').fill('Erkläre die zentrale Aussage.');
  await tutor.getByRole('button', { name: 'Frage stellen' }).click();
  await expect(tutor.getByRole('alert')).toContainText('خدمة الذكاء الاصطناعي');
  await expect(tutor.getByLabel('Was möchtest du über den Artikel wissen?')).toHaveValue('Erkläre die zentrale Aussage.');
});

test('article tutor remains usable on a narrow mobile viewport', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.route('**/api/ai', route => route.fulfill({
    status: 200,
    contentType: 'application/json',
    body: JSON.stringify({ answer: 'Die Aussage wird anhand des Artikels erläutert.' }),
  }));
  await page.goto(articleRoute, { waitUntil: 'domcontentloaded' });
  const tutor = page.locator('.article-tutor');
  await tutor.getByRole('button', { name: /KI-Lernbegleitung/ }).click();
  await tutor.getByLabel('Antwortsprache').selectOption('de');
  await tutor.getByLabel('Was möchtest du über den Artikel wissen?').fill('Was ist die zentrale Aussage?');
  await tutor.getByRole('button', { name: 'Frage stellen' }).click();
  await expect(tutor.locator('.article-tutor-answer')).toBeVisible();
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
  expect(overflow).toBe(false);
});
