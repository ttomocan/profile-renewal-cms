import './globals.css';
import type { Metadata } from 'next';
import { createMetadata } from '@/lib/seo';

// メタデータの定数
const META_TITLE = 'Web開発・個人開発・ブログ運営の活動記録｜ともきゃん';

/**
 * メタデータを生成する
 */
export async function generateMetadata(): Promise<Metadata> {
  const description = 'Webエンジニア・ともきゃんの活動記録です。Web制作、Next.jsやAIを使った個人開発、ブログ運営、キャリア、育児と働き方で得た学びを発信しています。';

  return createMetadata({
    title: META_TITLE,
    description,
    path: '/diary/',
  });
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return children;
}
