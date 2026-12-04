'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { CalendarDays, CircleUser, Tags, type LucideIcon } from 'lucide-react';
import { APP_NAME } from '@/lib/shared/appInfo';
import { APP_PAGES, isPageOrChild, type AppPageHref } from '@/lib/shared/appPages';

// 画面ごとのメニューのアイコン
// ※画面の一覧は lib/shared/appPages.ts。画面を追加してここに無いと型エラーになる
const MENU_ICONS: Record<AppPageHref, LucideIcon> = {
  '/calendar': CalendarDays,
  '/categories': Tags,
  '/account': CircleUser,
};

type SideMenuProps = {
  // 表示中のページを初期状態に戻す
  onResetPage: () => void;
};

export default function SideMenu({ onResetPage }: SideMenuProps) {
  // 現在のパス（選択中のメニューを判定するため）
  const pathname = usePathname();

  return (
    // 画面幅で見た目を切り替える
    // ・スマホ（md 未満）：画面下に固定したタブバー（アイコン＋小さな文字を横に並べる）
    //   ※モーダル（z-50）より奥に置くため z-40。本文が隠れないよう AppShell で下に余白を空けている
    // ・md 以上：左のサイドメニュー。幅は 176px（w-44）で、項目名が1行に収まる最小限にしている
    <aside className="fixed inset-x-0 bottom-0 z-40 border-t border-gray-200 bg-white md:static md:w-44 md:shrink-0 md:border-t-0 md:border-r md:p-3">
      {/* アプリ名（スマホのタブバーでは場所が無いので表示しない） */}
      <h1 className="hidden md:mb-4 md:block md:px-3 md:py-1 md:text-base md:font-bold">
        {APP_NAME}
      </h1>

      <nav aria-label="メインメニュー">
        <ul className="flex md:block md:space-y-1">
          {APP_PAGES.map((item) => {
            // そのページ自体を表示中か
            const isCurrentPage = pathname === item.href;
            // 選択中の表示にするか（/account/edit などの下の階層も含める）
            const isActive = isPageOrChild(pathname, item.href);
            const Icon = MENU_ICONS[item.href];

            return (
              <li key={item.href} className="flex-1">
                <Link
                  href={item.href}
                  onClick={() => {
                    // 表示中の画面を押した場合は、他の画面から移動したときと同じ初期状態にする
                    if (isCurrentPage) {
                      onResetPage();
                    }
                  }}
                  aria-current={isCurrentPage ? 'page' : undefined}
                  className={`flex flex-col items-center gap-0.5 whitespace-nowrap py-2 text-[11px] md:flex-row md:gap-2 md:rounded-lg md:px-3 md:text-sm ${
                    isActive
                      ? 'font-bold text-blue-600 md:font-normal md:bg-blue-600 md:text-white'
                      : 'text-gray-500 md:text-gray-700 md:hover:bg-gray-100'
                  }`}
                >
                  {/* スマホではアイコンを少し大きく、文字はその下に小さく表示する */}
                  <Icon className="size-5.5 md:size-4.5" />
                  {item.name}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </aside>
  );
}
