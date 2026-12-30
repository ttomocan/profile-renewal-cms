import Link from 'next/link';
import Image from 'next/image';
import type { Blog } from '@/app/_libs/microcms';
import { formatDate, formatDateISO } from '@/app/_libs/utils';
import { readingMinutes } from '@/lib/readingTime';
import Category from '../Category';
import styles from './index.module.css';
import { addHeadingIds, type TableOfContentsItem } from '@/lib/tableOfContents';
import { getArticleContent } from '@/lib/articleContent';

type Props = {
  data: Blog;
};

function numberHeadings(items: TableOfContentsItem[]) {
  let section = 0;
  let subsection = 0;
  return items.map(item => {
    if (item.level === 2) {
      section++;
      subsection = 0;
    } else {
      if (section === 0) section = 1;
      subsection++;
    }
    const number = String(section).padStart(2, '0');
    return { ...item, number: item.level === 2 ? number : `${number}.${subsection}` };
  });
}

export default function Article({ data }: Props) {
  const article = addHeadingIds(getArticleContent(data));
  const published = data.publishedAt ?? data.createdAt;
  const revised = data.revisedAt && formatDateISO(data.revisedAt) > formatDateISO(published)
    ? data.revisedAt
    : null;
  const minutes = readingMinutes(article.content);
  const visibleCount = article.items.length >= 5 ? 3 : article.items.length;
  const entries = numberHeadings(article.items).map(item => (
    <li key={item.id} className={item.level === 3 ? styles.tableOfContentsSubItem : undefined}>
      <a href={`#${item.id}`}>
        <span aria-hidden="true">{item.number}</span>
        {item.title}
      </a>
    </li>
  ));

  return (
    <div className={styles.article}>
      <h1 className={styles.title}>{data.title}</h1>
      <div className={styles.meta}>
        <Link href={`/diary/category/${data.category.id}`} className={styles.categoryLink}>
          <Category category={data.category} subtle />
        </Link>
        <time dateTime={formatDateISO(published)}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <rect x="3" y="5" width="18" height="16" rx="2" />
            <path d="M7 2v6m10-6v6M3 11h18" />
          </svg>
          <span className="u-visually-hidden">公開日</span>{formatDate(published)}
        </time>
        {revised && <time dateTime={formatDateISO(revised)}>更新 {formatDate(revised)}</time>}
        {minutes > 0 && (
          <span className={styles.duration}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <circle cx="12" cy="12" r="9" />
              <path d="M12 7v5l3.5 2" />
            </svg>
            約{minutes}分で読めます
          </span>
        )}
      </div>
      {data.description?.trim() && <p className={styles.description}>{data.description}</p>}
      {data.thumbnail && (
        <div className={styles.thumbnailWrapper}>
          <Image
            src={data.thumbnail.url}
            alt={data.thumbnailAlt?.trim() || `${data.title}のアイキャッチ画像`}
            className={styles.thumbnail}
            width={data.thumbnail.width}
            height={data.thumbnail.height}
            sizes="(max-width: 880px) calc(100vw - 40px), 840px"
            loading="eager"
            fetchPriority="high"
          />
        </div>
      )}
      {entries.length >= 2 && (
        <nav className={styles.tableOfContents} aria-labelledby="table-of-contents-title">
          <h2 id="table-of-contents-title" className={styles.tableOfContentsTitle}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true" focusable="false">
              <path d="M9 6h11M9 12h11M9 18h11" />
              <circle cx="4" cy="6" r="1" fill="currentColor" stroke="none" />
              <circle cx="4" cy="12" r="1" fill="currentColor" stroke="none" />
              <circle cx="4" cy="18" r="1" fill="currentColor" stroke="none" />
            </svg>
            目次
          </h2>
          <ol>{entries.slice(0, visibleCount)}</ol>
          {entries.length > visibleCount && (
            <details>
              <summary>
                <span className={styles.expand}>残り{entries.length - visibleCount}項目を表示する</span>
                <span className={styles.collapse}>目次を折りたたむ</span>
              </summary>
              <ol start={visibleCount + 1}>{entries.slice(visibleCount)}</ol>
            </details>
          )}
        </nav>
      )}
      <div
        className={`${styles.content} c-text-links`}
        dangerouslySetInnerHTML={{
          __html: article.content,
        }}
      />
    </div>
  );
}
