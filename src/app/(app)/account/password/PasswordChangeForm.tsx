'use client'; // クライアント（ブラウザ）側で動作

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import {
  fieldStyle,
  formCardStyle,
  inputStyle,
  labelStyle,
  primaryButtonStyle,
} from '@/lib/formStyles';

// パスワード変更フォーム
export default function PasswordChangeForm() {
  const router = useRouter();
  const [errorMessage, setErrorMessage] = useState('');

  const handleSubmit = async (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault(); // デフォルトの送信動作をキャンセル
    setErrorMessage(''); // 送信前にエラーをクリア

    const formData = new FormData(e.currentTarget);
    const oldPassword = formData.get('oldPassword') as string;
    const newPassword = formData.get('newPassword') as string;
    const confirmPassword = formData.get('confirmPassword') as string;

    // 入力データのバリデーション
    if (!oldPassword?.trim() || !newPassword?.trim() || !confirmPassword?.trim()) {
      setErrorMessage('すべての項目を入力してください。');
      return;
    }
    if (newPassword !== confirmPassword) {
      setErrorMessage('新しいパスワードが一致しません。');
      return;
    }

    try {
      // パスワード変更APIにPUTリクエストを送信
      const res = await fetch('/api/users/password', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ oldPassword, newPassword }),
      });

      if (res.ok) {
        // 変更成功時はマイページへ
        router.push('/account?password-changed=1');
      } else {
        // 変更失敗時はエラー情報を表示
        const data = await res.json();
        setErrorMessage(data.message || 'パスワード変更に失敗しました。');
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
          <label className={labelStyle} htmlFor="oldPassword">
            現在のパスワード
          </label>
          <input
            type="password"
            id="oldPassword"
            name="oldPassword"
            required
            className={inputStyle}
          />
        </div>

        <div className={fieldStyle}>
          <label className={labelStyle} htmlFor="newPassword">
            新しいパスワード
          </label>
          <input
            type="password"
            id="newPassword"
            name="newPassword"
            required
            className={inputStyle}
          />
        </div>

        <div className={fieldStyle}>
          <label className={labelStyle} htmlFor="confirmPassword">
            新しいパスワード（確認用）
          </label>
          <input
            type="password"
            id="confirmPassword"
            name="confirmPassword"
            required
            className={inputStyle}
          />
        </div>

        <button type="submit" className={`w-full mt-2 ${primaryButtonStyle}`}>
          更新
        </button>
      </form>
    </>
  );
}
