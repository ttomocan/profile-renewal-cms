import Image from 'next/image';
import Link from 'next/link';
import PersonJsonLd from '@/app/_components/PersonJsonLd';
import BreadcrumbListJsonLd from '@/app/_components/BreadcrumbListJsonLd';

export default function Page() {
  const breadcrumbItems = [
    { label: 'トップ', href: '/' },
    { label: 'プロフィール・経歴', active: true },
  ];

  return (
    <>
      <section className="p-about__section p-about__section--intro inner inner-s">
        <h2 className="c-heading-lv2 fadeUpTrigger">
          <span className="c-heading-lv2-en">Profile</span>
          <span className="c-heading-lv2-ja">Web制作での経験</span>
        </h2>
        <div className="p-about__intro-body">
          <div className="p-about__intro-image">
            <Image src="/img/pages/about/img_tomocan.jpg" alt="Webエンジニア ともきゃんのプロフィール写真" width={200} height={200} sizes="200px" loading="eager" fetchPriority="low" />
          </div>
          <div className="p-about__intro-copy fadeUpTrigger">
            <p>
              名古屋在住のWebエンジニア「ともきゃん」です。Web制作会社で、WordPressを中心としたフロントエンド実装、CMS構築、UI改善、SEO、公開後の運用に携わってきました。
              <br />
              デザインデータを再現するだけでなく、コンテンツを更新する人の作業や、公開前の品質確認まで考えて実装することを大切にしています。
            </p>
            <p className="p-about__intro-signature">
              <Image src="/img/pages/about/text_sign.svg" alt="" width={135} height={27} aria-hidden="true" />
            </p>
          </div>
        </div>
      </section>

      <section className="p-about__section inner">
        <h2 className="c-heading-lv2 fadeUpTrigger">
          <span className="c-heading-lv2-en">Experience</span>
          <span className="c-heading-lv2-ja">実務経験</span>
        </h2>
        <dl className="p-about__facts fadeUpTrigger">
          <div className="p-about__fact">
            <dt>Webエンジニア経験</dt>
            <dd>2016年から</dd>
          </div>
          <div className="p-about__fact">
            <dt>Web制作会社</dt>
            <dd>3社で実務経験</dd>
          </div>
          <div className="p-about__fact">
            <dt>Web制作への参画</dt>
            <dd>250件以上</dd>
          </div>
        </dl>
        <p className="p-about__copy fadeUpTrigger">コーポレートサイト、ブランドサイト、オウンドメディアなどの制作に携わり、実装からCMS構築、レスポンシブ調整、SEO、運用・保守まで担当してきました。</p>
        <div className="p-about__career fadeUpTrigger" aria-labelledby="career-heading">
          <h3 id="career-heading">学歴・職歴</h3>
          <p className="p-about__career-note">勤務先は匿名で記載しています。</p>
          <dl className="p-about__career-list">
            <div>
              <dt><time dateTime="2012-04">2012年4月</time>〜<time dateTime="2016-03">2016年3月</time></dt>
              <dd>専門学校（入学〜卒業）</dd>
            </div>
            <div>
              <dt><time dateTime="2016-04">2016年4月</time>〜<time dateTime="2022-06">2022年6月</time></dt>
              <dd>Web制作会社A</dd>
            </div>
            <div>
              <dt><time dateTime="2022-07">2022年7月</time>〜<time dateTime="2025-11">2025年11月</time></dt>
              <dd>Web制作会社B</dd>
            </div>
            <div>
              <dt><time dateTime="2026-01">2026年1月</time>〜現在</dt>
              <dd>Web制作会社C</dd>
            </div>
          </dl>
        </div>
        <div className="p-about__cta fadeUpTrigger">
          <Link href="/result/" className="c-button__link">
            担当範囲が分かる制作実績を見る
          </Link>
        </div>
      </section>

      <section className="p-about__section p-about__section--compact inner">
        <h2 className="c-heading-lv2 fadeUpTrigger">
          <span className="c-heading-lv2-en">Strength</span>
          <span className="c-heading-lv2-ja">得意な領域</span>
        </h2>
        <ul className="p-about__strength-list fadeUpTrigger">
          <li>
            <strong>WordPress・CMS構築</strong>
            <span>テーマ開発、投稿機能、カスタムブロック、カスタムフィールド、既存テーマの改修に対応します。</span>
          </li>
          <li>
            <strong>フロントエンド実装</strong>
            <span>HTML、CSS、JavaScriptを使い、各画面幅と運用後の変更を考慮して実装します。</span>
          </li>
          <li>
            <strong>UI改善・品質確認</strong>
            <span>情報の優先順位、操作性、アクセシビリティ、ブラウザ間の差異を確認します。</span>
          </li>
          <li>
            <strong>SEO・運用</strong>
            <span>文書構造、メタ情報、表示速度、更新のしやすさを含めて改善します。</span>
          </li>
        </ul>
        <div className="p-about__cta fadeUpTrigger">
          <Link href="/skill/" className="c-button__link">
            経験区分ごとの対応スキルを見る
          </Link>
        </div>
      </section>

      <section className="p-about__section p-about__section--compact inner inner-s">
        <h2 className="c-heading-lv2 fadeUpTrigger">
          <span className="c-heading-lv2-en">Work Style</span>
          <span className="c-heading-lv2-ja">仕事で大切にしていること</span>
        </h2>
        <div className="p-about__copy fadeUpTrigger">
          <p>要件やデザインの背景を理解し、実装上の制約や運用時の注意点を早めに共有します。チームでは、デザイナーやディレクターの意図と、実装・CMSの仕様をつなぐ役割を担います。</p>
          <p>コンテンツを更新する人の作業と、制作チームが改修する際の扱いやすさを考え、公開後も修正しやすい構成を意識しています。</p>
        </div>
      </section>

      <section className="p-about__section p-about__section--compact inner inner-s">
        <h2 className="c-heading-lv2 fadeUpTrigger">
          <span className="c-heading-lv2-en">Personal Work</span>
          <span className="c-heading-lv2-ja">個人開発・発信活動</span>
        </h2>
        <div className="p-about__copy fadeUpTrigger">
          <p>個人では、Next.js、React、TypeScript、microCMSを使ったWeb開発に取り組んでいます。</p>
          <p>「いろポン！」は、色彩検定の学習中に感じた色名の覚えにくさをきっかけに作った、色をクイズで覚える個人開発のWebアプリです。</p>
        </div>
        <div className="p-about__related-links fadeUpTrigger">
          <Link href="/diary/iropon-release/" className="c-text-link">「いろポン！」の目的・開発経緯を読む</Link>
        </div>
      </section>

      <section className="p-about__section inner inner-s">
        <h2 className="c-heading-lv2 fadeUpTrigger">
          <span className="c-heading-lv2-en">Background</span>
          <span className="c-heading-lv2-ja">プロフィール・保有資格</span>
        </h2>
        <div className="p-about__profile-body fadeUpTrigger">
          <table className="c-table-01">
            <tbody>
              <tr>
                <th scope="row">名前</th>
                <td>
                  ともきゃん
                  <span className="u-text-note">本名＋英語のcan（できる）を組み合わせた造語です。</span>
                </td>
              </tr>
              <tr>
                <th scope="row">活動拠点</th>
                <td>名古屋市（リモートワーク対応可能）</td>
              </tr>
              <tr>
                <th scope="row">家族</th>
                <td>妻と息子の3人家族</td>
              </tr>
              <tr>
                <th scope="row">趣味</th>
                <td>ブログ、読書、ゲーム</td>
              </tr>
              <tr>
                <th scope="row">座右の銘</th>
                <td>遊ぶように生きる（人生というゲームを、ワクワクしながらプレイすること）</td>
              </tr>
              <tr>
                <th scope="row">好きな漫画</th>
                <td>NARUTO（特に波の国編）</td>
              </tr>
            </tbody>
          </table>
          <div className="p-about__qualifications" aria-labelledby="qualifications-heading">
            <h3 id="qualifications-heading">保有資格</h3>
            <ul>
              <li>1級ウェブデザイン技能士</li>
              <li>Webクリエイター能力認定 エキスパート</li>
              <li>Webデザイナー検定 エキスパート</li>
              <li>色彩検定1級</li>
              <li>マルチメディア検定 エキスパート</li>
              <li>ITパスポート</li>
            </ul>
          </div>
        </div>
      </section>

      <section className="p-about__section p-about__section--contact inner inner-s" aria-labelledby="about-contact-heading">
        <h2 id="about-contact-heading" className="c-heading-lv2 fadeUpTrigger">
          <span className="c-heading-lv2-en">Contact</span>
          <span className="c-heading-lv2-ja">採用・協業のご相談</span>
        </h2>
        <div className="p-about__copy fadeUpTrigger">
          <p>プロフィールや経歴をご覧いただき、採用、業務委託、協業について確認したいことがありましたら、お問い合わせ内容を添えてご連絡ください。</p>
        </div>
        <div className="p-about__cta fadeUpTrigger">
          <Link href="/contact/" className="c-button__link">
            採用・協業について問い合わせる
          </Link>
        </div>
      </section>

      <PersonJsonLd />
      <BreadcrumbListJsonLd items={breadcrumbItems} />
    </>
  );
}
