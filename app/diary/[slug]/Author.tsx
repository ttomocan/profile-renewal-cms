import Image from 'next/image';
import Link from 'next/link';
import styles from './page.module.css';

export default function Author() {
  return (
    <section className={styles.author} aria-labelledby="author-heading">
      <h2 id="author-heading">この記事を書いた人</h2>
      <div className={styles.profile}>
        <Image src="/img/pages/top/img_tomocan.jpg" width={88} height={88} alt="" />
        <p className={styles.name}>ともきゃん</p>
        <p className={styles.bio}>
          名古屋在住のWebエンジニア兼ブロガー。Web制作歴10年以上。1級ウェブデザイン技能士・色彩検定1級。
          Web制作の現場で学んだことや、AIを活用した個人開発、仕事と子育ての両立について発信しています。
        </p>
        <div className={styles.links}>
          <Link href="/about/">プロフィールを見る</Link>
          <Link href="/result/">制作実績を見る</Link>
        </div>
      </div>
      <div className={styles.blogs}>
        <span>運営ブログ</span>
        <a className="c-link-external" href="https://www.newagevoice.com/" target="_blank" rel="noopener noreferrer">ともきゃんのボイトレ生活を見る</a>
        <a className="c-link-external" href="https://www.blogdesign-mania.com/" target="_blank" rel="noopener noreferrer">ブログデザインマニアを見る</a>
      </div>
    </section>
  );
}
