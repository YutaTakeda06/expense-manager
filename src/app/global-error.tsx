'use client'; // エラー画面はクライアントコンポーネントにする必要がある

import './globals.css';
import RouteError, { type RouteErrorProps } from '@/components/common/RouteError';
import { APP_NAME } from '@/lib/shared/appInfo';

// ルートレイアウト（app/layout.tsx）自体でエラーが起きたときの表示
// ※ルートレイアウトの代わりに表示されるため、html・body タグとスタイルの読み込みも自分で行う
export default function GlobalError(props: RouteErrorProps) {
  return (
    <html lang="ja">
      <body className="min-h-screen bg-gray-50">
        <title>{`エラーが発生しました | ${APP_NAME}`}</title>
        <RouteError {...props} />
      </body>
    </html>
  );
}
