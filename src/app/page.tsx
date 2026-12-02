import Link from 'next/link';

export default function Home() {
  return (
    // lg以上では画面の高さに固定（低すぎる画面では 640px を下限にしてスクロール）
    <main className="p-6 lg:h-screen lg:min-h-160">
      サービス概要ページにする
      <Link href="/login">
        ログイン
      </Link>
    </main>
  );
}
