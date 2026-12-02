"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CalendarDays, CircleUser, Tags } from "lucide-react";

// メニュー項目
const menuItems = [
  { name: "カレンダー", href: "/calendar", icon: CalendarDays },
  { name: "カテゴリ管理", href: "/categories", icon: Tags },
  { name: "マイページ", href: "/account", icon: CircleUser },
];

type SideMenuProps = {
  // 表示中のページを初期状態に戻す
  onResetPage: () => void;
};

export default function SideMenu({ onResetPage }: SideMenuProps) {
  // 現在のパス（選択中のメニューを判定するため）
  const pathname = usePathname();

  return (
    <aside className="w-56 shrink-0 border-r bg-gray-50 p-4">
      <h1 className="text-lg font-bold mb-6 px-2">家計管理</h1>

      <nav>
        <ul className="space-y-1">
          {menuItems.map((item) => {
            // そのページ自体を表示中か
            const isCurrentPage = pathname === item.href;
            // 選択中の表示にするか（/account/edit などの下の階層も含める）
            const isActive =
              isCurrentPage || pathname.startsWith(`${item.href}/`);
            const Icon = item.icon;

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
                    isActive
                      ? "bg-blue-600 text-white"
                      : "text-gray-700 hover:bg-gray-200"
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
