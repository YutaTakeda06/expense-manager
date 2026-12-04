import type { Metadata } from 'next';
import Link from 'next/link';
import {
  ChevronRight,
  CircleCheck,
  KeyRound,
  LogOut,
  UserPen,
  type LucideIcon,
} from 'lucide-react';
import { clickableCardStyle, pageTitleStyle } from '@/lib/shared/styles';

// タブのタイトル（後ろに「 | アプリ名」が付く）
export const metadata: Metadata = { title: 'マイページ' };

// メニュー項目の中身（アイコン・見出し・説明）
function MenuItemContent({
  icon: Icon,
  title,
  description,
}: {
  icon: LucideIcon;
  title: string;
  description: string;
}) {
  return (
    <>
      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-blue-50 text-blue-600">
        <Icon size={22} />
      </div>
      <div className="flex-1 text-left">
        <h2 className="font-bold text-gray-900">{title}</h2>
        <p className="text-sm text-gray-500">{description}</p>
      </div>
      <ChevronRight size={18} className="text-gray-400" />
    </>
  );
}

// メニュー項目の共通スタイル
const menuItemStyle = `${clickableCardStyle} flex w-full items-center gap-4 p-5`;

// マイページ
export default async function AccountPage({ searchParams }: PageProps<'/account'>) {
  const query = await searchParams;

  // クエリパラメータに応じたメッセージを設定
  const message = query.edited
    ? '会員情報を編集しました。'
    : query['password-changed']
      ? 'パスワードを変更しました。'
      : null;

  return (
    <main className="mx-auto max-w-2xl p-6">
      <h1 className={pageTitleStyle}>マイページ</h1>

      {message && (
        <div className="mb-6 flex items-center gap-2 rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-700">
          <CircleCheck size={18} className="shrink-0" />
          <p>{message}</p>
        </div>
      )}

      <div className="grid gap-4 md:grid-cols-2">
        <Link href="/account/edit" className={menuItemStyle}>
          <MenuItemContent
            icon={UserPen}
            title="会員情報の編集"
            description="氏名やメールアドレスを編集できます"
          />
        </Link>

        <Link href="/account/password" className={menuItemStyle}>
          <MenuItemContent
            icon={KeyRound}
            title="パスワード変更"
            description="パスワードを変更できます"
          />
        </Link>

        <form method="POST" action="/api/auth/logout">
          <button type="submit" className={menuItemStyle}>
            <MenuItemContent icon={LogOut} title="ログアウト" description="ログアウトします" />
          </button>
        </form>
      </div>
    </main>
  );
}
