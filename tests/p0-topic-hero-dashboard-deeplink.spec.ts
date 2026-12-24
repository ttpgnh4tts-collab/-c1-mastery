import { test, expect } from '@playwright/test';

test.describe('P0 topic hero, dashboard empty state and direct entry', () => {
  test('topic hero falls back to the local editorial illustration when the remote image fails', async ({ page }) => {
    await page.route('https://images.unsplash.com/**', route => route.abort());
    await page.goto('/?view=topic&topic=bildung');
    const heroImage = page.locator('.topic-hero-photo');
    await expect(heroImage).toHaveAttribute('src', '/images/hero-germany.svg');
    await expect(heroImage).toBeVisible();
  });

  test('first-session Weiterlernen state is compact and offers a library action', async ({ page }) => {
    for (const width of [1440, 500, 390]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto('/?view=home');
      await page.evaluate(() => localStorage.removeItem('c1-mastery-progress-v1'));
      await page.reload();
      const panel = page.locator('.continue-panel');
      await expect(panel).toHaveClass(/continue-panel-empty/);
      await expect(panel.getByRole('heading', { name: 'Starte mit einem Thema, das dich interessiert.' })).toBeVisible();
      await expect(panel.getByRole('button', { name: 'Themen entdecken' })).toBeVisible();
      await expect(panel.locator('.save-continue')).toHaveCount(0);
      await panel.getByRole('button', { name: 'Themen entdecken' }).click();
      await expect(page).toHaveURL(/view=library/);
    }
  });

  test('existing learning progress keeps the resume card and bookmark action', async ({ page }) => {
    await page.goto('/?view=home');
    await page.evaluate(() => {
      localStorage.setItem('c1-mastery-progress-v1', JSON.stringify({
        completedArticles: [],
        quizResults: {},
        quizAttempts: [],
        discussionAnswers: {},
        lastOpenedArticle: { topicId: 'bildung', articleIndex: 0, articleId: 'bildung-0' }
      }));
    });
    await page.reload();
    const panel = page.locator('.continue-panel');
    await expect(panel).not.toHaveClass(/continue-panel-empty/);
    await expect(panel.getByRole('button', { name: 'Weiterlesen' })).toBeVisible();
    await expect(panel.locator('.save-continue')).toBeVisible();
  });

  test('direct article entry shows context once and internal navigation clears it', async ({ page }) => {
    await page.goto('/?view=article&topic=bildung&article=0');
    await expect(page.getByRole('complementary', { name: 'Direkter Einstieg' })).toContainText('einem Artikel');
    await page.locator('.back-link').click();
    await expect(page.getByRole('complementary', { name: 'Direkter Einstieg' })).toHaveCount(0);
  });

  test('direct topic entry offers the library and can be dismissed', async ({ page }) => {
    await page.goto('/?view=topic&topic=bildung');
    const context = page.getByRole('complementary', { name: 'Direkter Einstieg' });
    await expect(context).toContainText('einem Themenbereich');
    await context.getByRole('button', { name: 'Hinweis schließen' }).click();
    await expect(context).toHaveCount(0);
  });

  test('normal internal navigation does not create a direct-entry banner', async ({ page }) => {
    await page.goto('/?view=home');
    await page.getByRole('button', { name: /Alle Themen ansehen/ }).click();
    await page.getByRole('button', { name: /Bildung & Erziehung/ }).first().click();
    await expect(page.getByRole('complementary', { name: 'Direkter Einstieg' })).toHaveCount(0);
  });
});
