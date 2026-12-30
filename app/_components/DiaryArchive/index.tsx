import PageTitle from '@/app/_components/PageTitle';
import Blog from '@/app/_components/Blog';

export default function DiaryArchive({ children }: { children: React.ReactNode }) {
  return (
    <>
      <PageTitle title="Diary" sub="ともきゃん日記" isHeading={false} />
      <main id="main" tabIndex={-1}>{children}</main>
      <Blog />
    </>
  );
}
