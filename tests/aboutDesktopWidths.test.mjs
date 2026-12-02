import assert from 'node:assert/strict';
import test from 'node:test';
import * as sass from 'sass';
import postcss from 'postcss';
import { createDiaryHarness } from './helpers/diaryPageHarness.mjs';

test('プロフィールの本文コンテナはPC幅だけ共通の広い幅にそろえる', async () => {
  const harness = createDiaryHarness({});
  const html = await harness.render(harness.load('app/about/page.tsx').default());
  const layout = harness.load('app/about/layout.tsx').default;
  const serverMarkup = await harness.render(layout({ children: null }));
  assert.match(serverMarkup, /<main[^>]*id="main"[^>]*class="p-about"/);
  const sections = [...html.matchAll(/<section class="([^"]+)"/g)].map(([, classes]) => classes);
  assert.equal(sections.length, 7);
  assert.ok(sections.every(classes => classes.split(' ').includes('inner')));
  assert.equal(sections.filter(classes => classes.split(' ').includes('inner-s')).length, 5);

  const about = postcss.parse(sass.compile('styles/pages/about.scss').css);
  const common = postcss.parse(sass.compile('styles/common/style.scss').css);
  const find = (tree, selector, prop) => {
    const matches = [];
    tree.walkRules(selector, rule => rule.walkDecls(prop, decl => {
      matches.push([decl.value, rule.parent.type === 'atrule' ? rule.parent.params : null]);
    }));
    return matches;
  };
  const wide = find(common, '.inner', 'max-width')[0][0];
  const narrow = find(common, '.inner.inner-s', 'max-width')[0][0];
  assert.notEqual(narrow, wide);
  assert.deepEqual(find(about, '.p-about > section.inner.inner-s', 'max-width'), [[wide, '(min-width: 1041px)']]);
  const notes = [
    '.p-about .p-about__intro-copy',
    '.p-about .p-about__section--compact > .p-about__copy',
    '.p-about .p-about__section--contact > .p-about__copy',
  ];
  let proseRuleFound = false;
  about.walkRules((rule) => {
    if (rule.parent.type !== 'atrule' || rule.parent.params !== '(min-width: 1041px)') return;
    if (!notes.every(s => rule.selectors.includes(s))) return;
    proseRuleFound = true;
    assert.equal(rule.nodes.find(d => d.prop === 'max-width')?.value, '640px');
    assert.equal(rule.nodes.find(d => d.prop === 'width')?.value, '100%');
  });
  assert.ok(proseRuleFound);
  assert.equal(find(about, '.p-about .p-about__profile-body', 'max-width').length, 0);
});
