'use client';

import { useEffect } from 'react';
import ErrorView from '@/components/common/ErrorView';

export type RouteErrorProps = {
  error: unknown; // 発生したエラー（Error とは限らない）
  retry: () => void; // 画面をもう一度読み込んで表示し直す
};

// 画面の表示中に想定外のエラーが起きたときの表示（app/error.tsx などから使う）
export default function RouteError({ error, retry }: RouteErrorProps) {
  useEffect(() => {
    console.error('画面の表示中にエラーが発生しました。', error);
  }, [error]);

  // サーバーで起きたエラーには、サーバーのログと照らし合わせるための ID（digest）が付く
  const digest =
    error instanceof Error && 'digest' in error && typeof error.digest === 'string'
      ? error.digest
      : null;

  return (
    <div className="p-6">
      <ErrorView
        title="画面を表示できませんでした"
        message={`予期しないエラーが発生しました。「再読み込み」で直らない場合は、時間をおいてもう一度お試しください。${
          digest ? `（エラーID：${digest}）` : ''
        }`}
        onRetry={retry}
        homeHref="/"
      />
    </div>
  );
}
