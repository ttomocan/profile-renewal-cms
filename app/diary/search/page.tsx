import DiaryArchive from '@/app/_components/DiaryArchive';
import { Suspense } from 'react';
import type { Metadata } from 'next';
import { getBlogList } from '@/app/_libs/microcms';
import { DIARY_LIST_LIMIT } from '@/app/_constants';
import DiaryList from '@/app/_components/DiaryList';
import DiaryListSkeleton from '@/app/_components/DiaryListSkeleton';
import SearchField from '@/app/_components/SearchField';
import styles from './page.module.css';
import Breadcrumb from '@/app/_components/Breadcrumb';
import BreadcrumbListJsonLd from '@/app/_components/BreadcrumbListJsonLd';
import { createMetadata } from '@/lib/seo';

type Props = {
  searchParams: Promise<{
    q?: string;
  }>;
};

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const resolvedSearchParams = await searchParams;
  const query = resolvedSearchParams.q;
  const title = query ? `「${query}」の検索結果` : '記事検索';
  const description = query
    ? `「${query}」に関する記事の検索結果を表示しています。ともきゃん日記の記事を検索できます。`
    : 'ともきゃん日記の記事を検索できます。Web制作、ブログ運営、日常の出来事など、気になるキーワードで記事を探してみてください。';

  return createMetadata({
    title: `${title}｜ともきゃん`,
    description,
    path: '/diary/search/',
    noindex: true,
  });
}

// 検索結果を表示するコンポーネント
async function SearchResults({ query }: { query: string | undefined }) {
  const { contents: blog, totalCount } = await getBlogList({
    limit: DIARY_LIST_LIMIT,
    q: query,
  });

  return (
    <>
      {query && (
        <div className={styles['search-info']}>
          <p>
            「{query}」の検索結果: {totalCount}件
          </p>
        </div>
      )}
      <DiaryList blog={blog} eagerFirstImage />
    </>
  );
}

export default async function Page({ searchParams }: Props) {
  const resolvedSearchParams = await searchParams;
  const query = resolvedSearchParams.q;

  const breadcrumbItems = [
    { label: 'トップ', href: '/' },
    { label: 'ともきゃん日記', href: '/diary/' },
    { label: '記事検索', active: true },
  ];

  return (
    <DiaryArchive>
      <Breadcrumb items={breadcrumbItems} />
      <section className="inner">
        <h1 className={styles.title}>{query ? `「${query}」の検索結果` : 'ともきゃん日記の記事検索'}</h1>
        <h2 className="u-visually-hidden">検索結果の記事一覧</h2>
        <SearchField defaultValue={query} />
        <Suspense fallback={<DiaryListSkeleton />}>
          <SearchResults query={query} />
        </Suspense>
      </section>
      <BreadcrumbListJsonLd items={breadcrumbItems} />
    </DiaryArchive>
  );
}
