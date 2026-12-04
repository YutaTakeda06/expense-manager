import type { Metadata } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';
import './globals.css';
import { APP_NAME } from '@/lib/shared/appInfo';

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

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
    <html lang="ja" className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
