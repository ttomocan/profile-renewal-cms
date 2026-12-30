import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import postcss from 'postcss';
import { createDiaryHarness } from './helpers/diaryPageHarness.mjs';

const category = { id: 'activity', name: '活動記録' };
const article = (id, title) => ({ id, title, description: `${title}の概要`, category, publishedAt: '2025-10-21', content: '<p>CMSの本文</p>' });
const relatedArticles = [article('iropon-release', 'CMSのいろポン記事'), article('commu-type-check', 'CMSのコミュ力記事'), article('site-renewal', 'CMSのリニューアル記事')];
const lifestyle = article('work-childcare-balance', '育児と暮らしの記事');
const hrefs = html => [...html.matchAll(/href="([^"]+)"/g)].map(([, href]) => href.replace(/\/$/, ''));

function fixture({ blog = [lifestyle] } = {}) {
  const calls = [];
  const harness = createDiaryHarness({
    getAllCategoryList: async () => [category],
    getCategoryDetail: async id => ({ ...category, id }),
    getBlogList: async queries => {
      calls.push(JSON.parse(JSON.stringify(queries)));
      return { contents: blog, totalCount: blog.length, offset: 0, limit: 10 };
    },
  });
  return { ...harness, calls };
}

test('日記一覧はおすすめ枠と専用取得を持たず、元記事・検索・カテゴリ導線を保持する', async () => {
  const h = fixture({ blog: [lifestyle, ...relatedArticles] });
  const page = h.load('app/diary/page.tsx');
  const html = await h.render(await page.default({ searchParams: Promise.resolve({}) }));
  assert.doesNotMatch(html, /開発・学習のおすすめ記事|recommended-articles-heading|recommendedLink/);
  for (const item of relatedArticles) assert.ok(hrefs(html).includes(`/diary/${item.id}`));
  assert.match(html, /育児と暮らしの記事/);
  assert.match(html, /dateTime="2025-10-21"/);
  assert.match(html, /action="\/diary\/search\/" method="get"/);
  assert.match(html, /type="search"[^>]*name="q"/);
  assert.match(html, /id="diary-category"/);
  assert.deepEqual(h.calls, [{ limit: 10 }]);
});

test('日記ルートの検索・カテゴリ指定は既存CMS条件を保持し、おすすめを混ぜない', async () => {
  const h = fixture();
  const html = await h.render(await h.load('app/diary/page.tsx').default({ searchParams: Promise.resolve({ q: 'Next.js', category: 'activity' }) }));
  assert.doesNotMatch(html, /開発・学習のおすすめ記事/);
  assert.deepEqual(h.calls, [{ limit: 10, q: 'Next.js', filters: 'category[equals]activity' }]);
  assert.match(html, /value="Next.js"/);
  assert.match(html, /value="activity" selected=""/);
});

test('検索専用ルートはqと検索結果・件数を保持する', async () => {
  const h = fixture({ blog: [relatedArticles[0]] });
  const html = await h.render(await h.load('app/diary/search/page.tsx').default({ searchParams: Promise.resolve({ q: '色彩' }) }));
  assert.deepEqual(h.calls, [{ limit: 10, q: '色彩' }]);
  assert.match(html, /色彩/);
  assert.match(html, /検索結果: 1件/);
  assert.ok(hrefs(html).includes('/diary/iropon-release'));
  assert.doesNotMatch(html, /開発・学習のおすすめ記事/);
});

test('カテゴリ専用ルートと表示フォームは既存URLとフィルタを保持する', async () => {
  const h = fixture();
  const html = await h.render(await h.load('app/diary/category/[id]/page.tsx').default({ params: Promise.resolve({ id: 'activity' }) }));
  assert.deepEqual(h.calls, [{ limit: 10, filters: 'category[equals]activity' }]);
  assert.match(html, /育児と暮らしの記事/);
  assert.doesNotMatch(html, /開発・学習のおすすめ記事/);
  const Filter = h.load('app/_components/CategoryFilter/index.tsx').default;
  const { createElement } = await import('react');
  const formHtml = await h.render(createElement(Filter, { categories: [category], selectedCategoryId: 'activity' }));
  assert.match(formHtml, /<form[^>]*action="\/diary\/"[^>]*method="get"/);
  assert.match(formHtml, /<select[^>]*name="category"/);
  assert.match(formHtml, /value="activity" selected=""/);
  assert.match(formHtml, /<button[^>]*type="submit"/);
});

test('site-renewalのSEOタイトルは本文にない手順・改善点をうたわずCMS優先を保持する', () => {
  const h = fixture();
  const seo = h.load('lib/contentSeo.ts');
  assert.equal(seo.getBlogSeoTitle({ id: 'site-renewal', title: 'CMSのH1' }), 'WordPressからNext.js＋microCMSへリニューアルした記録');
  assert.equal(seo.getBlogSeoTitle({ id: 'site-renewal', title: 'CMSのH1', seoTitle: ' CMSで編集したSEOタイトル ' }), 'CMSで編集したSEOタイトル');
});

for (const technical of [false, true]) {
  test(`日記詳細は同カテゴリカードを残し関連ページを表示しない：技術記事=${technical}`, async () => {
    const current = article('current', technical ? 'Next.jsで制作した記事' : '育児の記事');
    const calls = [];
    const h = createDiaryHarness({
      getBlogDetail: async () => current,
      getBlogList: async query => { calls.push(JSON.parse(JSON.stringify(query))); return { contents: [current, ...relatedArticles] }; },
      getResults: async () => { throw new Error('関連ページ削除後は実績を取得しない'); },
    });
    const html = await h.render(await h.load('app/diary/[slug]/page.tsx').default({ params: Promise.resolve({ slug: 'current' }), searchParams: Promise.resolve({}) }));
    assert.deepEqual(calls, [{ limit: 4, filters: 'category[equals]activity' }]);
    assert.match(html, /同じカテゴリーの関連記事/);
    assert.match(html, /aria-label="同じカテゴリーの関連記事"/);
    assert.doesNotMatch(html, /splide|diary-slider-wrapper/);
    assert.doesNotMatch(html, /related-pages-heading/);
    assert.match(html, /CMSの本文/);
    for (const item of relatedArticles) assert.ok(hrefs(html).includes(`/diary/${item.id}`));
    assert.equal((html.match(/aria-label="記事「/g) || []).length, 3);
  });
}

test('日記詳細は同カテゴリの他記事がない場合に空カード領域を作らない', async () => {
  const current = article('only', '唯一の記事');
  const h = createDiaryHarness({ getBlogDetail: async () => current, getBlogList: async () => ({ contents: [current] }) });
  const html = await h.render(await h.load('app/diary/[slug]/page.tsx').default({ params: Promise.resolve({ slug: 'only' }), searchParams: Promise.resolve({}) }));
  assert.doesNotMatch(html, /related-articles-heading|related-pages-heading|記事がありません/);
  assert.match(html, /活動記録の一覧へ/);
});

test('関連記事が1件だけなら本文・カテゴリ条件と通常カードを保持する', async () => {
  const current = article('current', '現在の記事');
  const related = article('only-related', '唯一の関連記事');
  const h = createDiaryHarness({ getBlogDetail: async () => current, getBlogList: async () => ({ contents: [current, related] }) });
  const html = await h.render(await h.load('app/diary/[slug]/page.tsx').default({ params: Promise.resolve({ slug: current.id }), searchParams: Promise.resolve({}) }));
  assert.match(html, /同じカテゴリーの関連記事/);
  assert.match(html, /<ul class="[^"]+-cards" aria-label="同じカテゴリーの関連記事">/);
  assert.doesNotMatch(html, /splide__arrows|splide__track/);
  assert.ok(hrefs(html).includes('/diary/only-related'));
  assert.match(html, /CMSの本文/);
});

test('詳細は本文、著者、静的な関連記事の順で表示し、パンくずの末尾は構造化データにのみ残す', async () => {
  const current = article('current', '現在の記事');
  const h = createDiaryHarness({ getBlogDetail: async () => current, getBlogList: async () => ({ contents: [current, ...relatedArticles] }) });
  const html = await h.render(await h.load('app/diary/[slug]/page.tsx').default({ params: Promise.resolve({ slug: current.id }), searchParams: Promise.resolve({}) }));
  assert.match(html, /<main id="main"[^>]+>[\s\S]*CMSの本文[\s\S]*この記事を書いた人[\s\S]*related-articles-heading/);
  const nav = html.match(/<nav[^>]+aria-label="パンくずリスト"[\s\S]*?<\/nav>/)[0];
  assert.deepEqual(hrefs(nav), ['', '/diary']);
  assert.match(html, /BreadcrumbList.*"position":3.*現在の記事/);
  assert.doesNotMatch(html, /pagetitle|l-blog-area|splide/);
  for (const url of ['/about', '/result', 'https://www.newagevoice.com', 'https://www.blogdesign-mania.com']) {
    assert.ok(hrefs(html).includes(url));
  }

  const css = postcss.parse(readFileSync('app/diary/[slug]/page.module.css', 'utf8'));
  const columns = [];
  css.walkRules('.cards', rule => rule.walkDecls('grid-template-columns', decl => columns.push(decl.value)));
  assert.deepEqual(columns, ['repeat(3, minmax(0, 1fr))', 'minmax(0, 1fr)']);
});

test('目次は0〜1件で非表示、2〜4件で全表示、5件以上で先頭3件を残す', async () => {
  const h = fixture();
  const Article = h.load('app/_components/Article/index.tsx').default;
  for (const count of [0, 1, 2, 3, 4, 5, 10]) {
    const content = '<p>導入</p>' + Array.from({ length: count }, (_, i) =>
      i === 3 ? '<h3 id="child">小見出し</h3>' : `<h2>見出し${i}</h2>`).join('');
    const html = await h.render(Article({ data: { ...lifestyle, content } }));
    assert.equal(html.includes('table-of-contents-title'), count >= 2);
    assert.equal(html.includes('<details>'), count >= 5);
    assert.equal((html.split('<details>')[0].match(/href="#/g) || []).length, count < 2 ? 0 : count < 5 ? count : 3);
    if (count >= 5) {
      assert.ok(html.includes(`残り${count - 3}項目を表示する`));
      assert.match(html, /<details>[\s\S]*href="#child"[\s\S]*03\.1[\s\S]*04<\/span>/);
    }
  }
});

test('読了時間はHTML属性や空白を除外し、更新日は日本時間で翌日以降の改訂のみ表示する', async () => {
  const h = fixture();
  const { readingMinutes } = h.load('lib/readingTime.ts');
  assert.equal(readingMinutes('<img alt="a > b"> <!-- 非表示 -->&nbsp;'), 0);
  assert.equal(readingMinutes(`<p>${'あ'.repeat(499)}&amp;</p>`), 1);
  assert.equal(readingMinutes('あ'.repeat(501)), 2);
  const Article = h.load('app/_components/Article/index.tsx').default;
  for (const [revisedAt, visible] of [[undefined, false], ['2025-10-21T14:59Z', false], ['2025-10-21T15:00Z', true]]) {
    const html = await h.render(Article({ data: { ...lifestyle, revisedAt, updatedAt: '2026-01-01', description: ' ' } }));
    assert.equal(html.includes('更新 '), visible);
    assert.doesNotMatch(html, /-description"|<img/);
    assert.match(html, /約1分で読めます/);
  }
});
