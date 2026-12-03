'use client'; // クライアント（ブラウザ）側で動作

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link'; // 会員登録ページへのリンク用
import {
  fieldStyle,
  formCardStyle,
  inputStyle,
  labelStyle,
  linkStyle,
  primaryButtonStyle,
} from '@/lib/formStyles';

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
    <>
      {errorMessage && <p className="text-red-600 text-center mb-4">{errorMessage}</p>}
      <form onSubmit={handleSubmit} className={formCardStyle}>
        <div className={fieldStyle}>
          <label className={labelStyle} htmlFor="email">
            メールアドレス
          </label>
          <input type="email" id="email" name="email" required className={inputStyle} />
        </div>

        <div className={fieldStyle}>
          <label className={labelStyle} htmlFor="password">
            パスワード
          </label>
          <input type="password" id="password" name="password" required className={inputStyle} />
        </div>

        <button type="submit" className={`w-full mt-2 ${primaryButtonStyle}`}>
          ログイン
        </button>

        <div className="text-center mt-4">
          <Link href="/register" className={linkStyle}>
            会員登録はこちら
          </Link>
        </div>
      </form>
    </>
  );
}
