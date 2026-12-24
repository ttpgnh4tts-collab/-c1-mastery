import { test, expect } from '@playwright/test';

test('about and privacy pages are reachable and disclose known platform behavior', async ({ page }) => {
  await page.goto('/?view=about');
  await expect(page.getByRole('heading', { name: 'C1 Mastery', exact: true })).toBeVisible();
  await expect(page.getByText(/KI-Antworten sind Lernhilfen/)).toBeVisible();

  await page.getByRole('button', { name: 'Datenschutz' }).click();
  await expect(page.getByRole('heading', { name: 'Wie die Plattform mit Daten umgeht' })).toBeVisible();
  await expect(page.getByText(/lokalen Browserspeicher dieses Geräts/)).toBeVisible();
  await expect(page.getByText(/Verantwortliche Stelle, ladungsfähige Anschrift/)).toBeVisible();
});

test('route changes update title, description and Open Graph metadata', async ({ page }) => {
  await page.goto('/?view=library');
  await expect(page).toHaveTitle(/Themenbibliothek \| C1 Mastery/);
  await expect(page.locator('meta[property="og:title"]')).toHaveAttribute('content', /Themenbibliothek/);
  await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', /Lesetexte/);

  await page.getByRole('button', { name: /Bildung & Erziehung/ }).first().click();
  await expect(page).toHaveTitle(/Bildung & Erziehung \| Themen auf C1-Niveau/);
  const topicDescription = await page.locator('meta[property="og:description"]').getAttribute('content');
  expect(topicDescription).toBeTruthy();
  expect(topicDescription?.length ?? 0).toBeGreaterThan(40);
  expect(topicDescription).not.toContain('C1 Mastery – dein Lernraum');

  await page.goto('/?view=article&topic=digital&article=0');
  await expect(page).toHaveTitle(/Wie verändert die Digitalisierung unseren Alltag\? \| C1 Mastery/);
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', /view=article/);
  await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute('content', 'summary');
});
