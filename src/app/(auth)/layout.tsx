import { Wallet } from 'lucide-react';

// ログイン前の画面（ログイン・会員登録）の共通レイアウト
// 淡いグラデーションの背景の中央に、アプリ名とフォームを並べる
export default function AuthLayout({ children }: LayoutProps<'/'>) {
  return (
    <main className="flex flex-1 items-center justify-center bg-linear-to-br from-blue-50 via-white to-indigo-50 px-4 py-12">
      <div className="w-full max-w-md">
        <div className="mb-6 flex items-center justify-center gap-2">
          <Wallet size={28} className="text-blue-600" />
          <span className="text-2xl font-bold text-gray-900">家計簿</span>
        </div>
        {children}
      </div>
    </main>
  );
}
