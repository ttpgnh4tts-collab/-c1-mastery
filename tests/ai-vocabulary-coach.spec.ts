import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const articleRoute = '/?view=article&topic=digital&article=0';

test('contextual vocabulary coach requests an explanation only after the learner asks', async ({ page }) => {
  const requests: Array<{ task?: string; message?: string; context?: string }> = [];

  await page.route('**/api/ai', async route => {
    requests.push(route.request().postDataJSON());
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        answer: 'المعنى في هذا السياق، مع شرح الاستخدام ومثال ألماني بمستوى C1.',
      }),
    });
  });

  const response = await page.goto(articleRoute, { waitUntil: 'domcontentloaded' });
  expect(response?.ok()).toBeTruthy();

  const sentence = page.locator('.interactive-sentence').first();
  await expect(sentence).toBeVisible();
  const wordButton = sentence.locator('.word-token').first();
  const selectedWord = (await wordButton.textContent())?.trim() || '';
  expect(selectedWord).not.toBe('');
  expect(requests).toHaveLength(0);

  await wordButton.click();
  const popover = page.locator('.word-popover');
  await expect(popover).toBeVisible();
  const explainButton = popover.getByRole('button', { name: /اشرح الكلمة بالذكاء الاصطناعي/ });
  await expect(explainButton).toBeEnabled();
  await explainButton.click();

  const answer = popover.locator('.ai-word-answer');
  await expect(answer).toBeVisible();
  await expect(answer).toContainText('المعنى في هذا السياق');

  const accessibility = await new AxeBuilder({ page })
    .include('.ai-word-explain')
    .include('.ai-word-answer')
    .analyze();
  expect(accessibility.violations).toEqual([]);
  await expect.poll(() => requests.length).toBe(1);
  expect(requests[0].task).toBe('vocabulary');
  expect(requests[0].message).toContain(selectedWord);
  expect(requests[0].context).toContain('الجملة الأصلية:');
});

test('switching words prevents a late AI answer from appearing in the new word popover', async ({ page }) => {
  let requestReceived = false;
  let delayedResponseSettled = false;

  await page.route('**/api/ai', async route => {
    requestReceived = true;
    await new Promise(resolve => setTimeout(resolve, 800));
    delayedResponseSettled = true;
    try {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ answer: 'شرح قديم لا يجب عرضه للكلمة الجديدة.' }),
      });
    } catch {
      // The client is expected to abort the request when the learner selects another word.
    }
  });

  const response = await page.goto(articleRoute, { waitUntil: 'domcontentloaded' });
  expect(response?.ok()).toBeTruthy();

  const sentence = page.locator('.interactive-sentence').first();
  await expect(sentence).toBeVisible();
  const words = sentence.locator('.word-token');
  const firstWord = words.nth(0);
  const secondWord = words.nth(1);
  const secondWordText = (await secondWord.textContent())?.trim() || '';
  expect(secondWordText).not.toBe('');

  await firstWord.click();
  const popover = page.locator('.word-popover');
  const explainButton = popover.getByRole('button', { name: /اشرح الكلمة بالذكاء الاصطناعي/ });
  await explainButton.click();
  await expect.poll(() => requestReceived).toBe(true);

  await secondWord.click();
  await expect(popover.locator('h3')).toHaveText(secondWordText);
  await expect.poll(() => delayedResponseSettled).toBe(true);
  await expect(popover.locator('.ai-word-answer')).toHaveCount(0);
  await expect(popover.getByRole('button', { name: /اشرح الكلمة بالذكاء الاصطناعي/ })).toBeEnabled();
});
