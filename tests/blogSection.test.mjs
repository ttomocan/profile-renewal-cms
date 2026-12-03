import assert from 'node:assert/strict';
import test from 'node:test';
import { createElement } from 'react';
import { createDiaryHarness } from './helpers/diaryPageHarness.mjs';

const expectedCopy = 'ボイトレや話し方に関する情報を「ともきゃんのボイトレ生活」で、ブログのデザインやWordPressの活用に関する記事を「ブログデザインマニア」で公開しています。';

test('運営ブログは共通のリード文、PC限定改行と2つの外部リンクを表示する', async () => {
  const harness = createDiaryHarness({});
  const Blog = harness.load('app/_components/Blog/index.tsx').default;
  const html = await harness.render(createElement(Blog));
  const lead = html.match(/<p class="l-blog-area__lead fadeUpTrigger">([\s\S]*?)<\/p>/)?.[1];
  assert.ok(lead);
  assert.equal(lead.replace(/<[^>]*>/g, ''), expectedCopy);
  assert.match(lead, /<br class="u-pc-only"\/?\s*>/);
  assert.doesNotMatch(lead, /<br\s*\/?>/);
  const links = [...html.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/g)];
  assert.deepEqual(links.map(([, , text]) => text.trim()), ['ともきゃんのボイトレ生活を見る', 'ブログデザインマニアを見る']);
  assert.deepEqual(links.map(([, attributes]) => attributes.match(/href="([^"]+)"/)[1]), ['https://www.newagevoice.com/', 'https://www.blogdesign-mania.com/']);
  for (const [, attributes] of links) { assert.match(attributes, /target="_blank"/); assert.match(attributes, /rel="noopener noreferrer"/); }
});

test('Aboutは確定2リンクのみ削除し、個人開発の本文といろポンの開発経緯リンクを残す', async () => {
  const harness = createDiaryHarness({});
  const html = await harness.render(harness.load('app/about/page.tsx').default());
  assert.doesNotMatch(html, /個人開発・ブログの活動記録を読む|自主運営のWordPress実績を見る/);
  assert.match(html, /個人開発・発信活動/);
  assert.match(html, /色をクイズで覚える個人開発のWebアプリです。/);
  const related = html.match(/<div class="p-about__related-links fadeUpTrigger">([\s\S]*?)<\/div>/)?.[1];
  assert.ok(related);
  assert.equal((related.match(/<a\b/g) || []).length, 1);
  assert.match(related, /href="\/diary\/iropon-release\/?"/);
  assert.match(related, /「いろポン！」の目的・開発経緯を読む/);
});
