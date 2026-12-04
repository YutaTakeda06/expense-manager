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
    <aside className="w-56 shrink-0 border-r border-gray-200 bg-white p-4">
      <h1 className="text-lg font-bold mb-6 px-2">{APP_NAME}</h1>

      <nav>
        <ul className="space-y-1">
          {APP_PAGES.map((item) => {
            // そのページ自体を表示中か
            const isCurrentPage = pathname === item.href;
            // 選択中の表示にするか（/account/edit などの下の階層も含める）
            const isActive = isPageOrChild(pathname, item.href);
            const Icon = MENU_ICONS[item.href];

            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={() => {
                    // 表示中の画面を押した場合は、他の画面から移動したときと同じ初期状態にする
                    if (isCurrentPage) {
                      onResetPage();
                    }
                  }}
                  className={`flex items-center gap-2 rounded-lg px-3 py-2 ${
                    isActive ? 'bg-blue-600 text-white' : 'text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  <Icon size={18} />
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
