import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { mkdir, writeFile } from 'node:fs/promises';

const journeys = [
  { name: 'library', path: '/?view=library' },
  { name: 'home', path: '/?view=home' },
  { name: 'words', path: '/?view=words' },
  { name: 'language', path: '/?view=language' },
];

for (const journey of journeys) {
  test(`production route loads and records UX baseline: ${journey.name}`, async ({ page }, testInfo) => {
    const response = await page.goto(journey.path, { waitUntil: 'networkidle' });
    expect(response, 'The route should return a document response').not.toBeNull();
    expect(response!.ok(), `Unexpected HTTP status for ${journey.path}`).toBeTruthy();
    await expect(page).toHaveTitle(/C1 Mastery/i);
    await expect(page.locator('#root')).toBeVisible();

    await page.screenshot({
      path: testInfo.outputPath(`${journey.name}.png`),
      fullPage: true,
      animations: 'disabled',
    });

    const axe = await new AxeBuilder({ page }).analyze();
    const audit = {
      route: journey.path,
      project: testInfo.project.name,
      viewport: page.viewportSize(),
      auditedAt: new Date().toISOString(),
      violations: axe.violations.map((violation) => ({
        id: violation.id,
        impact: violation.impact,
        help: violation.help,
        helpUrl: violation.helpUrl,
        nodes: violation.nodes.map((node) => ({
          target: node.target,
          summary: node.failureSummary,
        })),
      })),
      passes: axe.passes.length,
      incomplete: axe.incomplete.length,
    };

    await mkdir(testInfo.outputDir, { recursive: true });
    await writeFile(
      testInfo.outputPath(`${journey.name}-axe.json`),
      JSON.stringify(audit, null, 2),
      'utf8',
    );

    console.log(
      `UX_AUDIT ${JSON.stringify({
        route: journey.path,
        project: testInfo.project.name,
        violations: audit.violations.length,
        byImpact: audit.violations.reduce<Record<string, number>>((counts, item) => {
          const key = item.impact || 'unknown';
          counts[key] = (counts[key] || 0) + 1;
          return counts;
        }, {}),
      })}`,
    );
  });
}
