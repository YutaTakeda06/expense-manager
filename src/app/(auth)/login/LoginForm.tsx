'use client'; // クライアント（ブラウザ）側で動作

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Lock, Mail } from 'lucide-react';
import FormError from '@/components/common/FormError';
import TextField from '@/components/common/TextField';
import { getErrorMessage } from '@/lib/client/apiClient';
import { login } from '@/lib/client/userApi';
import { primaryButtonStyle } from '@/lib/shared/styles';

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
      await login(email, password);
      // ログイン成功時はカレンダーページへ遷移
      router.push('/calendar');
      router.refresh(); // ログイン状態を反映するため、サーバーの表示を読み直す
    } catch (error) {
      // ログイン失敗時はエラー情報を表示
      setErrorMessage(getErrorMessage(error));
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
