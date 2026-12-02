"use client";

type DataLoadStatusProps = {
  isLoading: boolean;
  loadError: string | null;
};

// API からのデータ読み込み中・失敗時の表示
export default function DataLoadStatus({
  isLoading,
  loadError,
}: DataLoadStatusProps) {
  if (loadError) {
    return (
      <p className="text-red-600">
        {loadError}時間をおいて再読み込みしてください。
      </p>
    );
  }

  if (isLoading) {
    return <p className="text-gray-500">読み込み中...</p>;
  }

  return null;
}
