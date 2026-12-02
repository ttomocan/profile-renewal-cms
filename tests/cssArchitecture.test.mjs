import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import test from 'node:test';

const read = path => readFileSync(path, 'utf8');

test('ResultCard owns its styles and the featured variant is explicit', () => {
  const component = read('components/ResultCard.tsx');
  assert.match(component, /import styles from '\.\/ResultCard\.module\.scss'/);
  assert.match(read('app/page.tsx'), /<ResultsSlider[^>]*variant="featured"/);
  const css = read('components/ResultCard.module.scss');
  assert.match(css, /\.result-card/);
  assert.match(css, /\.result-card--featured/);
  for (const file of ['styles/pages/top.scss','styles/pages/result.scss']) {
    assert.doesNotMatch(read(file), /\.result-card\s*\{/);
  }
});

test('both diary forms use the same live stylesheet without component leftovers', () => {
  for (const component of ['CategoryFilter', 'SearchField']) {
    assert.match(read('app/_components/' + component + '/index.tsx'), /DiaryFilterControls\.module\.css/);
    assert.equal(existsSync('app/_components/' + component + '/index.module.css'), false);
  }
  assert.match(read('tests/accessibility.test.mjs'), /DiaryFilterControls\.module\.css/);
});
