export default function Blog() {
  return (
    <aside className="l-blog-area" aria-labelledby="blog-area-heading">
      <div className="l-blog-area__image" aria-hidden="true">
        <picture>
          <source srcSet="/img/common/bg_blog_sp.webp" type="image/webp" media="(max-width: 767px)" />
          <source srcSet="/img/common/bg_blog_sp.jpg" media="(max-width: 767px)" />
          <source srcSet="/img/common/bg_blog.webp" type="image/webp" />
          <img src="/img/common/bg_blog.jpg" alt="" width={1366} height={400} sizes="100vw" loading="lazy" decoding="async" />
        </picture>
      </div>
      <div className="l-blog-area__wrap inner">
        <h2 id="blog-area-heading" className="c-heading-lv2 fadeUpTrigger --color-w">
          <span className="c-heading-lv2-en">Blog</span>
          <span className="c-heading-lv2-ja">運営ブログ</span>
        </h2>
        <p className="l-blog-area__lead fadeUpTrigger">
          ボイトレや話し方に関する情報を「ともきゃんのボイトレ生活」で、
          <br className="u-pc-only" />
          ブログのデザインやWordPressの活用に関する記事を「ブログデザインマニア」で公開しています。
        </p>
        <div className="l-blog-area__button fadeUpTrigger">
          <a href="https://www.newagevoice.com/" target="_blank" rel="noopener noreferrer" className="c-button__link-external c-link-external --w">
            ともきゃんのボイトレ生活を見る
          </a>
          <a href="https://www.blogdesign-mania.com/" target="_blank" rel="noopener noreferrer" className="c-button__link-external c-link-external --w">
            ブログデザインマニアを見る
          </a>
        </div>
      </div>
    </aside>
  );
}
