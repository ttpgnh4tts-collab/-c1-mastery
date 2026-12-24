import { test, expect } from '@playwright/test';

test('search fields expose descriptive accessible names', async ({ page }) => {
  await page.goto('/?view=library');
  await expect(page.getByRole('searchbox', { name: 'Themen oder Stichwörter suchen' })).toBeVisible();

  await page.goto('/?view=words');
  await expect(page.getByRole('searchbox', { name: 'Gespeicherte Wörter suchen' })).toBeVisible();

  await page.goto('/?view=language');
  await expect(page.getByRole('searchbox', { name: 'Redemittel, Bedeutungen oder Anwendungen suchen' })).toBeVisible();
});

test('interactive German words expose keyboard and screen-reader state', async ({ page }) => {
  await page.goto('/?view=article&topic=digital&article=0');
  const word = page.getByRole('button', { name: 'Wort Digitalisierung analysieren' }).first();
  await expect(word).toBeVisible();
  await word.focus();
  await expect(word).toBeFocused();
  await word.press('Enter');
  await expect(word).toHaveAttribute('aria-expanded', 'true');
  await expect(page.getByRole('dialog', { name: 'Wortanalyse: Digitalisierung' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Wortanalyse schließen' })).toBeVisible();
});

test('German article text and Arabic translations declare language and direction', async ({ page }) => {
  await page.goto('/?view=article&topic=digital&article=0');
  await expect(page.locator('.interactive-text').first()).toHaveAttribute('lang', 'de');
  await expect(page.locator('.interactive-text').first()).toHaveAttribute('dir', 'ltr');
  const translationToggle = page.getByRole('button', { name: 'ترجمة الجملة' }).first();
  await expect(translationToggle).toBeVisible();
  await translationToggle.click();
  await expect(page.locator('.sentence-translation').first()).toHaveAttribute('lang', 'ar');
  await expect(page.locator('.sentence-translation').first()).toHaveAttribute('dir', 'rtl');
});

test('article tutor input updates language and direction with the selected answer language', async ({ page }) => {
  await page.goto('/?view=article&topic=digital&article=0');
  await page.getByRole('button', { name: /KI-Lernbegleitung zu diesem Artikel/ }).click();
  const question = page.getByRole('textbox', { name: 'Was möchtest du über den Artikel wissen?' });
  await expect(question).toHaveAttribute('lang', 'ar');
  await expect(question).toHaveAttribute('dir', 'rtl');
  await page.getByLabel('Antwortsprache').selectOption('de');
  await expect(question).toHaveAttribute('lang', 'de');
  await expect(question).toHaveAttribute('dir', 'ltr');
});
