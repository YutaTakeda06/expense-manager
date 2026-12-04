import Link from 'next/link';
import { CircleAlert, RotateCw } from 'lucide-react';
import { cardStyle, primaryButtonStyle, secondaryButtonStyle } from '@/lib/shared/styles';

type ErrorViewProps = {
  title: string; // 何が起きたか（例：データを読み込めませんでした）
  message?: string; // 詳しい内容・どうすればよいか
  onRetry?: () => void; // 渡すと「再読み込み」ボタンを表示する
  homeHref?: string; // 渡すと、その画面へ戻るリンクを表示する
};

// エラーの表示（読み込みの失敗・エラー画面・ページが見つからない画面で共通）
export default function ErrorView({ title, message, onRetry, homeHref }: ErrorViewProps) {
  return (
    <div className={`${cardStyle} mx-auto w-full max-w-lg p-8 text-center`} role="alert">
      <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-600">
        <CircleAlert size={24} />
      </div>
      <h2 className="text-lg font-bold text-gray-900">{title}</h2>
      {message && <p className="mt-2 text-sm text-gray-600">{message}</p>}

      {(onRetry || homeHref) && (
        <div className="mt-6 flex justify-center gap-2">
          {onRetry && (
            <button
              type="button"
              onClick={onRetry}
              className={`flex items-center gap-1 ${primaryButtonStyle}`}
            >
              <RotateCw size={16} />
              再読み込み
            </button>
          )}
          {homeHref && (
            <Link href={homeHref} className={secondaryButtonStyle}>
              トップへ戻る
            </Link>
          )}
        </div>
      )}
    </div>
  );
}
