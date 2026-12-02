'use client'; // クライアント（ブラウザ）側で動作

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';

// マイページ
export default function AccountPage() {
  const searchParams = useSearchParams();

  // メニュー項目の共通スタイル
  const menuItemStyle = "w-full flex items-center p-4 border border-gray-300 rounded shadow-lg hover:ring-2 hover:ring-indigo-200 hover:shadow-xl hover:bg-gray-100";

  // クエリパラメータに応じたメッセージを設定
  const message =
    searchParams.get('edited') ? '会員情報を編集しました。' :
    searchParams.get('password-changed') ? 'パスワードを変更しました。' :
    null;

  return (
    <>
      {message && (
        <div className="w-full bg-green-100 text-green-800 p-3 text-center shadow-md flex items-center justify-center">
          {message}
        </div>
      )}
      <main className="container mx-auto px-4 py-8">
        <h1 className="text-center mb-8">マイページ</h1>

        <div className="grid md:grid-cols-2 gap-8 max-w-2xl mx-auto">
          <Link href="/account/edit" className={menuItemStyle}>
            <div className="flex flex-col text-left">
              <h2 className="mt-0 font-medium">会員情報の編集</h2>
              <p className="text-gray-600">氏名やメールアドレスを編集できます</p>
            </div>
          </Link>

          <Link href="/account/password" className={menuItemStyle}>
            <div className="flex flex-col text-left">
              <h2 className="mt-0 font-medium">パスワード変更</h2>
              <p className="text-gray-600">パスワードを変更できます</p>
            </div>
          </Link>

          <form method="POST" action="/api/auth/logout">
            <button type="submit" className={menuItemStyle}>
              <div className="flex flex-col text-left">
                <h2 className="mt-0 font-medium">ログアウト</h2>
                <p className="text-gray-600">ログアウトします</p>
              </div>
            </button>
          </form>
        </div>
      </main>
    </>
  );
}