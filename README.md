# ともきゃんのプロフィールサイト

Web制作の実績、担当領域、プロフィール、開発日記を掲載するポートフォリオです。Next.js App Router・TypeScriptで実装し、制作実績と日記はmicroCMSで管理しています。

## 設計と実装

- [CSS設計と回帰テスト](docs/css-architecture.md): 共通SCSS・ページ固有のレイアウト・CSS Modulesの分担、BEMの命名規則、初回描画のズレをなくした経緯。
- [制作実績のデータ設計](README-results.md): microCMSで管理する実績の項目と表示。
- [パフォーマンス検証](scripts/performance/README.md): 固定CMSデータを使った修正前後の比較方法。

## ローカル開発

Node.js 24を使用します。実データで起動する場合は、`.env.local` に `MICROCMS_SERVICE_DOMAIN` と `MICROCMS_API_KEY` を設定します。キーはコミットしません。実データに接続せず検証する場合は、上記のパフォーマンス検証にあるCMSの固定データを使えます。

```bash
npm ci
npm run dev
```

[http://localhost:3000](http://localhost:3000) で確認できます。

```bash
npm test
npm run lint
npm run typecheck
```

## SEO・Core Web Vitalsの検証

本番相当の確認は、開発サーバーではなくビルド後のサーバーで行います。

```bash
npm run lint
npm run typecheck
npm run build
npx next start
```

Chrome DevToolsのLighthouseで、トップ、`/result/`、実績詳細、`/diary/`、記事詳細、`/contact/`をPC・モバイルの両方で確認してください。CLIを使う場合は、別ターミナルで次のように実行できます。

```bash
npx lighthouse@12 http://localhost:3000/ --only-categories=performance,seo,accessibility --output=html --output-path=./lighthouse-home.html
```

目標値はLCP 2.5秒以内、INP 200ms以内、CLS 0.1以下です。Lighthouseはラボ値のため、公開後はPageSpeed InsightsまたはSearch Consoleのフィールドデータも併せて確認してください。

microCMSのSEO・ケーススタディ項目と運用上の注意は [`docs/seo-cms-operations.md`](docs/seo-cms-operations.md) にまとめています。
