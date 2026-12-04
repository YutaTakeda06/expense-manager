'use client'; // エラー画面はクライアントコンポーネントにする必要がある

import RouteError, { type RouteErrorProps } from '@/components/common/RouteError';

// 画面で想定外のエラーが起きたときの表示（ログイン後の画面は (app)/error.tsx が表示する）
export default function Error(props: RouteErrorProps) {
  return <RouteError {...props} />;
}
