'use client'; // エラー画面はクライアントコンポーネントにする必要がある

import RouteError, { type RouteErrorProps } from '@/components/common/RouteError';

// ログイン後の画面で想定外のエラーが起きたときの表示（サイドメニューは残したまま表示する）
export default function Error(props: RouteErrorProps) {
  return <RouteError {...props} />;
}
