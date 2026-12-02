import Image from 'next/image';
import styles from './ResultCard.module.scss';
import ResultCategoryIcon from './ResultCategoryIcon';
import Link from 'next/link';
import { parseRoles, safeGetProjectType, safeGetCover, safeGetWorkType } from '@/lib/parse';
import { groupProjectTechnologies } from '@/lib/resultPresentation';
import { createMetaDescription } from '@/lib/seo';
import type { ResultItem } from '@/types/results';

const WORK_TYPE_MODIFIERS = new Map([
  ['side', 'side'],
  ['work-type-side', 'side'],
  ['freelance', 'freelance'],
  ['work-type-freelance', 'freelance'],
  ['personal', 'personal'],
  ['未分類', 'unclassified'],
]);

export type ResultCardVariant = 'standard' | 'featured';

interface ResultCardProps {
  result: ResultItem;
  variant?: ResultCardVariant;
  disableLink?: boolean; // リンクを無効化するオプション
  showTechnologies?: boolean;
  eagerImage?: boolean;
}

export default function ResultCard({ result, disableLink = false, showTechnologies = true, eagerImage = false, variant = 'standard' }: ResultCardProps) {
  const { id, title, summary } = result;

  const workType = safeGetWorkType(result);
  const workTypeModifier = WORK_TYPE_MODIFIERS.get(workType);
  const projectTypes = safeGetProjectType(result).split(' / ').map(type => type.trim()).filter((type, index, types) => type && types.indexOf(type) === index);
  const cover = safeGetCover(result, true); // 一覧ページではOGP画像を使用
  const roles = parseRoles(result);
  const technologies = groupProjectTechnologies(result.techStack).technologies;
  const cardSummary = createMetaDescription(summary, 90);

  const cardContent = (
    <>
      <div className="result-card__image">
        <Image src={cover.url} alt="" fill sizes="(max-width: 767px) calc(100vw - 40px), (max-width: 1200px) 50vw, 33vw" className="result-card__image-img" loading={eagerImage ? 'eager' : 'lazy'} />
        <div className="result-card__overlay"></div>
        {!disableLink && (
          <div className="result-card__action-icon" aria-hidden="true">
            <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
            </svg>
          </div>
        )}
      </div>
      <div className="result-card__content">
        <div className="result-card__meta">
          <span className={`result-card__work-type${workTypeModifier ? ` result-card__work-type--${workTypeModifier}` : ''}`}>{workType}</span>
          {projectTypes.map(projectType => (
            <span className="result-card__category" key={projectType}>
              <ResultCategoryIcon category={projectType} />
              {projectType}
            </span>
          ))}
        </div>
        <h3 className="result-card__title">{title}</h3>
        {roles.length > 0 && <p className="result-card__responsibility">担当：{roles.join(' / ')}</p>}
        {showTechnologies && technologies.length > 0 && (
          <ul className="result-card__technologies" aria-label="使用技術">
            {technologies.map((technology) => (
              <li key={technology}>{technology}</li>
            ))}
          </ul>
        )}
        <p className="result-card__summary">{cardSummary}</p>
        {!disableLink && <span className="result-card__detail-text">この制作実績を見る</span>}
      </div>
    </>
  );

  return (
    <article className={`result-card ${styles['result-card']} ${styles[`result-card--${variant}`]}${eagerImage ? '' : ' fadeUpTrigger'}`}>
      {disableLink ? (
        <div className="result-card__link">{cardContent}</div>
      ) : (
        <Link href={`/result/${id}/`} className="result-card__link" aria-label={`${title}の制作実績を見る`}>
          {cardContent}
        </Link>
      )}
    </article>
  );
}
