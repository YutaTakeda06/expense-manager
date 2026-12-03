'use client'; // クライアント（ブラウザ）側で動作

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Lock, Mail } from 'lucide-react';
import FormError from '@/components/common/FormError';
import TextField from '@/components/common/TextField';
import { primaryButtonStyle } from '@/lib/styles';

// ログインフォーム
export default function LoginForm() {
  const router = useRouter();
  const [errorMessage, setErrorMessage] = useState(''); // エラーメッセージ

  // フォーム送信時のイベントハンドラ
  const handleSubmit = async (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault(); // デフォルトの送信動作をキャンセル
    setErrorMessage(''); // 送信前にエラーをクリア

    const formData = new FormData(e.currentTarget);
    const email = formData.get('email') as string;
    const password = formData.get('password') as string;

    // 入力データのバリデーション
    if (!email?.trim() || !password?.trim()) {
      setErrorMessage('メールアドレスとパスワードを入力してください。');
      return;
    }

    try {
      // ログインAPIにPOSTリクエストを送信
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
        headers: { 'Content-Type': 'application/json' },
      });

      if (res.ok) {
        // ログイン成功時はカレンダーページへ遷移
        router.push('/calendar');
        router.refresh(); // ヘッダー更新のためWebページを再読み込み
      } else {
        // ログイン失敗時はエラー情報を表示
        const data = await res.json();
        setErrorMessage(data.message || 'ログインに失敗しました。');
      }
    } catch {
      setErrorMessage('通信エラーが発生しました。');
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <FormError message={errorMessage} />

      <TextField
        label="メールアドレス"
        name="email"
        icon={Mail}
        type="email"
        required
        autoComplete="email"
        placeholder="example@mail.com"
      />
      <TextField
        label="パスワード"
        name="password"
        icon={Lock}
        type="password"
        required
        autoComplete="current-password"
        placeholder="パスワードを入力"
      />

      <button type="submit" className={`mt-2 w-full ${primaryButtonStyle}`}>
        ログイン
      </button>
    </form>
  );
}
