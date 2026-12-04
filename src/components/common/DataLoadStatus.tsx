'use client';

import ErrorView from '@/components/common/ErrorView';

type DataLoadStatusProps = {
  isLoading: boolean;
  loadError: string | null; // 失敗の内容（通信エラー・サーバーエラーなど）
  onRetry: () => void; // 「再読み込み」ボタンを押したとき
};

// API からのデータ読み込み中・失敗時の表示
export default function DataLoadStatus({ isLoading, loadError, onRetry }: DataLoadStatusProps) {
  if (loadError) {
    return <ErrorView title="データを読み込めませんでした" message={loadError} onRetry={onRetry} />;
  }

  if (isLoading) {
    return (
      <p className="text-gray-500" role="status">
        読み込み中...
      </p>
    );
  }

  return null;
}
