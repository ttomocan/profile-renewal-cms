import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const read = path => readFileSync(path, 'utf8');

test('Profile-specific class names use the p-about block and flat BEM elements', () => {
  const page = read('app/about/page.tsx');
  for (const [, list] of page.matchAll(/className="([^"]+)"/g)) {
    for (const name of list.split(/\s+/)) {
      if (/^(?:c-|u-|inner(?:-s)?$|fadeUpTrigger$)/.test(name)) continue;
      assert.match(name, /^p-about__[a-z]+(?:-[a-z]+)*(?:--[a-z]+(?:-[a-z]+)*)?$/);
      if (name.includes('--')) assert.ok(list.split(/\s+/).includes(name.split('--')[0]));
    }
  }
  assert.match(page, /p-about__intro-signature/);
});

test('Result card skin and work type use BEM modifiers', () => {
  const scss = read('components/ResultCard.module.scss');
  const component = read('components/ResultCard.tsx');
  assert.match(scss, /\.result-card\s*\{/);
  assert.match(scss, /\.result-card--featured/);
  assert.match(scss, /\.result-card__work-type--unclassified/);
  assert.doesNotMatch(scss, /data-variant|\.work-type-work-type/);
  assert.match(component, /styles\['result-card'\]/);
  assert.match(component, /result-card--\$\{variant\}/);
});
