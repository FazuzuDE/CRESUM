const { execFileSync } = require('node:child_process');

const shared = {
  'lib/exercise-library.ts': 'catalog',
  'lib/exercise-artwork.ts': 'catalog',
  'lib/exercise-technique/catalog.ts': 'technique',
  'lib/exercise-technique/sources.ts': 'references',
  'supabase/functions/_shared/plan-catalog.ts': 'generated',
  'docs/localization-additions.json': 'localization records',
};

function audit(base, head, exerciseId) {
  const git = (...args) =>
    execFileSync('git', args, { encoding: 'utf8', maxBuffer: 8 * 1024 * 1024 });
  const revision = (ref) =>
    git('rev-parse', '--verify', '--end-of-options', ref + '^{commit}').trim();
  const baseSha = revision(base);
  const headSha = revision(head);
  const mergeBase = git('merge-base', baseSha, headSha).trim();
  const diff = (options, ...paths) =>
    git(
      'diff',
      '--no-ext-diff',
      ...options,
      mergeBase,
      headSha,
      '--',
      ...paths,
    );
  const files = diff(['--name-status', '--no-renames', '-z']).split('\0');
  files.pop();
  const categories = {};
  const review = [];
  const completedLocales = new Map();

  for (let index = 0; index < files.length; index += 2) {
    const [status, path] = files.slice(index, index + 2);
    const local =
      /^lib\/i18n\/locales\/([\w-]+)\/(catalog|technique-content)\.ts$/.exec(
        path,
      );
    const search = /^lib\/i18n\/search\/([\w-]+)\.ts$/.exec(path);
    const sourceRecord = /^docs\/localization-[\w-]+-source\.json$/.test(path);
    const asset = path.startsWith('assets/exercises/' + exerciseId + '/');
    const test = /^lib\/__tests__\/exercise-[\w-]+\.test\.tsx?$/.test(path);
    const category = asset
      ? 'artwork'
      : local
        ? local[2] === 'catalog'
          ? 'translations'
          : 'translated technique'
        : search
          ? 'search'
          : sourceRecord
            ? 'localization records'
            : test
              ? 'tests'
              : Object.hasOwn(shared, path)
                ? shared[path]
                : undefined;

    if (!category || !['A', 'M'].includes(status)) {
      review.push({
        path,
        reason: 'outside the expected paths for a card addition',
      });
      continue;
    }
    const additions = asset
      ? []
      : diff(['--unified=0'], path)
          .split('\n')
          .filter((line) => line.startsWith('+') && !line.startsWith('+++'));
    if (
      !asset &&
      category !== 'references' &&
      !sourceRecord &&
      !additions.some((line) => line.includes(exerciseId))
    ) {
      review.push({
        path,
        reason: 'no added line references the requested exercise ID',
      });
      continue;
    }
    (categories[category] ??= []).push(path);
    if (local || search) {
      const language = (local ?? search)[1];
      const covered = completedLocales.get(language) ?? new Set();
      covered.add(category);
      completedLocales.set(language, covered);
    }
  }

  return {
    exerciseId,
    mergeBase,
    head: headSha,
    changedFiles: files.length / 2,
    counts: Object.fromEntries(
      Object.entries(categories).map(([name, paths]) => [name, paths.length]),
    ),
    localesWithTranslationsTechniqueAndSearch: [...completedLocales]
      .filter(([, coverage]) => coverage.size === 3)
      .map(([language]) => language)
      .sort(),
    review,
  };
}

if (require.main === module) {
  const [base, head, exerciseId] = process.argv.slice(2);
  if (
    process.argv.length !== 5 ||
    !/^[a-z0-9]+(?:-[a-z0-9]+)+$/.test(exerciseId)
  ) {
    console.error(
      'Usage: node scripts/report-exercise-pr-scope.cjs <base> <head> <exercise-id>',
    );
    process.exitCode = 2;
  } else {
    try {
      const report = audit(base, head, exerciseId);
      console.log(JSON.stringify(report, null, 2));
      if (report.review.length || !report.changedFiles) process.exitCode = 1;
    } catch (error) {
      console.error(error.message);
      process.exitCode = 2;
    }
  }
}
