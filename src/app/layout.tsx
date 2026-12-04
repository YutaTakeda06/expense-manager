import type { Metadata } from 'next';
import './globals.css';
import { APP_NAME } from '@/lib/shared/appInfo';

export const metadata: Metadata = {
  // 各ページは metadata の title に画面名だけを書く（タブには「カレンダー | 予算家計簿」のように出る）
  title: {
    template: `%s | ${APP_NAME}`,
    default: APP_NAME, // 画面名を付けていないページのタイトル
  },
  description: '予算と支出をカレンダーで管理する家計簿アプリ',
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="ja" className="h-full antialiased">
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
