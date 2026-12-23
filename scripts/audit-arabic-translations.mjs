import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';

const source = readFileSync(new URL('../src/articles/generated.ts', import.meta.url), 'utf8');
const compiled = ts.transpileModule(source, {
  compilerOptions: {
    module: ts.ModuleKind.CommonJS,
    target: ts.ScriptTarget.ES2022,
  },
});
const exports = {};
const module = { exports };
vm.runInNewContext(compiled.outputText, { exports, module });

const generatedArticles = exports.generatedArticles ?? module.exports.generatedArticles;
if (!generatedArticles || typeof generatedArticles !== 'object') {
  throw new Error('Could not load generatedArticles from src/articles/generated.ts');
}

const segmenter = new Intl.Segmenter('de', { granularity: 'sentence' });
const issues = [];
let articleCount = 0;
let sectionCount = 0;
let germanSentenceCount = 0;
let arabicTranslationCount = 0;
let emptyTranslationCount = 0;
let missingSectionCount = 0;
let mismatchCount = 0;
let passingArticles = 0;

for (const [themeId, articles] of Object.entries(generatedArticles)) {
  if (!Array.isArray(articles)) continue;

  for (const [articleIndex, article] of articles.entries()) {
    articleCount += 1;
    const articleIssues = [];
    const sections = Array.isArray(article.sections) ? article.sections : [];

    if (!sections.length) {
      articleIssues.push('article has no sections');
    }

    for (const [sectionIndex, section] of sections.entries()) {
      sectionCount += 1;
      const germanText = typeof section.text === 'string' ? section.text : '';
      const germanSentences = [...segmenter.segment(germanText)]
        .filter(({ segment }) => segment.trim().length > 0);
      const translations = Array.isArray(section.translations) ? section.translations : [];

      germanSentenceCount += germanSentences.length;
      arabicTranslationCount += translations.length;

      const emptyCount = translations.filter(
        (translation) => typeof translation !== 'string' || translation.trim().length === 0,
      ).length;
      emptyTranslationCount += emptyCount;

      if (!Array.isArray(section.translations)) {
        missingSectionCount += 1;
        articleIssues.push(`section ${sectionIndex + 1}: missing Arabic translations array`);
      }

      if (emptyCount > 0) {
        articleIssues.push(`section ${sectionIndex + 1}: ${emptyCount} empty/invalid Arabic translation(s)`);
      }

      if (germanSentences.length !== translations.length) {
        mismatchCount += 1;
        articleIssues.push(
          `section ${sectionIndex + 1}: ${germanSentences.length} German sentence(s) vs ${translations.length} Arabic translation(s)`,
        );
      }
    }

    if (articleIssues.length) {
      issues.push({
        article: article.id ?? `${themeId}-${articleIndex + 1}`,
        title: article.title ?? '(untitled)',
        issues: articleIssues,
      });
    } else {
      passingArticles += 1;
    }
  }
}

console.log('Arabic translation alignment audit (structural only)');
console.log(`Articles: ${articleCount}; passing structurally: ${passingArticles}/${articleCount}`);
console.log(`Sections: ${sectionCount}`);
console.log(`German sentences: ${germanSentenceCount}; Arabic translation entries: ${arabicTranslationCount}`);
console.log(`Empty/invalid Arabic entries: ${emptyTranslationCount}`);
console.log(`Sections missing a translation array: ${missingSectionCount}`);
console.log(`Sentence/translation count mismatches: ${mismatchCount}`);

for (const issue of issues) {
  console.log(`\n[${issue.article}] ${issue.title}`);
  for (const detail of issue.issues) console.log(`  - ${detail}`);
}

console.log('\nNote: matching counts do not prove semantic accuracy or correct sentence-by-sentence alignment.');
