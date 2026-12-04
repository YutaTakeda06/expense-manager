import ErrorView from '@/components/common/ErrorView';

// 存在しない URL を開いたときの表示
export default function NotFound() {
  return (
    <main className="flex flex-1 items-center justify-center bg-gray-50 p-6">
      <ErrorView
        title="ページが見つかりません"
        message="URL が間違っているか、ページが移動・削除された可能性があります。"
        homeHref="/"
      />
    </main>
  );
}
