import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import Link from 'next/link';
import { getBlogDetail, getBlogList } from '@/app/_libs/microcms';
import Article from '@/app/_components/Article';
import Breadcrumb from '@/app/_components/Breadcrumb';
import BlogPostJsonLd from '@/app/_components/BlogPostJsonLd';
import BreadcrumbListJsonLd from '@/app/_components/BreadcrumbListJsonLd';
import { createMetadata } from '@/lib/seo';
import { getBlogSeoDescription, getBlogSeoTitle } from '@/lib/contentSeo';
import Image from 'next/image';
import Category from '@/app/_components/Category';
import Date from '@/app/_components/Date';
import Author from './Author';
import styles from './page.module.css';

type Props = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ dk?: string }>;
};

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const resolvedParams = await params;
  const resolvedSearchParams = await searchParams;
  const data = await getBlogDetail(resolvedParams.slug, { draftKey: resolvedSearchParams.dk });
  const title = getBlogSeoTitle(data);
  const description = getBlogSeoDescription(data);

  return createMetadata({
    title,
    description,
    path: `/diary/${resolvedParams.slug}/`,
    type: 'article',
    image: data.thumbnail?.url,
    imageAlt: data.thumbnailAlt?.trim() || `${data.title}のアイキャッチ画像`,
    noindex: Boolean(resolvedSearchParams.dk),
  });
}

export default async function Page({ params, searchParams }: Props) {
  const resolvedParams = await params;
  const resolvedSearchParams = await searchParams;
  const data = await getBlogDetail(resolvedParams.slug, { draftKey: resolvedSearchParams.dk }).catch(notFound);
  const relatedData = await getBlogList({ limit: 4, filters: `category[equals]${data.category.id}` });
  const relatedArticles = relatedData.contents.filter((article) => article.id !== data.id).slice(0, 3);
  const pageUrl = `https://www.tomocan.site/diary/${resolvedParams.slug}/`;

  const breadcrumbItems = [
    { label: 'トップ', href: '/' },
    { label: 'ともきゃん日記', href: '/diary/' },
    { label: data.title, active: true },
  ];

  return (
    <main id="main" tabIndex={-1} className={styles.main}>
      <Breadcrumb items={breadcrumbItems.slice(0, 2)} compact />
      <article className={styles.detail}>
        <Article data={data} />
        <Author />

        {relatedArticles.length > 0 && (
          <section className={styles.related} aria-labelledby="related-articles-heading">
            <h2 id="related-articles-heading">同じカテゴリーの関連記事</h2>
            <ul className={styles.cards} aria-label="同じカテゴリーの関連記事">
              {relatedArticles.map(article => (
                <li key={article.id}>
                  <Link className={styles.card} href={`/diary/${article.id}/`} aria-label={`記事「${article.title}」を読む`}>
                    <div className={styles.picture}>
                      <Image
                        src={article.thumbnail?.url || '/img/common/ogp.png'}
                        alt=""
                        fill
                        sizes="(max-width: 767px) 112px, (max-width: 1079px) 31vw, 331px"
                      />
                    </div>
                    <div className={styles.info}>
                      <h3>{article.title}</h3>
                      <div className={styles.meta}>
                        <Category category={article.category} subtle />
                        <Date date={article.publishedAt ?? article.createdAt} />
                      </div>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}

        <div className={styles.footer}>
          <Link href="/diary/" className="c-button__link --return">
            活動記録の一覧へ
          </Link>
        </div>
      </article>
      <BlogPostJsonLd blog={data} url={pageUrl} />
      <BreadcrumbListJsonLd items={breadcrumbItems} />
    </main>
  );
}
