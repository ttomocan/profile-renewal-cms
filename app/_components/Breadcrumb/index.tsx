import Link from 'next/link';
import styles from './index.module.css';

export type BreadcrumbItem = {
  label: string;
  href?: string;
  active?: boolean;
};

type Props = {
  compact?: boolean;
  items: BreadcrumbItem[];
};

export default function Breadcrumb({ items, compact }: Props) {
  return (
    <nav className={compact ? `${styles.breadcrumb} ${styles.compact}` : styles.breadcrumb} aria-label="パンくずリスト">
      <div className="inner">
        <ol className={styles.list}>
          {items.map((item, index) => (
            <li key={index} className={styles.item}>
              {item.href && !item.active ? (
                <Link href={item.href} className={styles.link}>
                  {item.label}
                </Link>
              ) : (
                <span className={styles.current} aria-current={item.active ? 'page' : undefined}>
                  {item.label}
                </span>
              )}
            </li>
          ))}
        </ol>
      </div>
    </nav>
  );
}
