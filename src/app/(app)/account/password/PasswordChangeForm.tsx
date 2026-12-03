'use client'; // クライアント（ブラウザ）側で動作

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { KeyRound, Lock } from 'lucide-react';
import FormError from '@/components/common/FormError';
import TextField from '@/components/common/TextField';
import { primaryButtonStyle } from '@/lib/styles';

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
    <form onSubmit={handleSubmit}>
      <FormError message={errorMessage} />

      <TextField
        label="現在のパスワード"
        name="oldPassword"
        icon={Lock}
        type="password"
        required
        autoComplete="current-password"
        placeholder="現在のパスワードを入力"
      />
      <TextField
        label="新しいパスワード"
        name="newPassword"
        icon={KeyRound}
        type="password"
        required
        minLength={8}
        autoComplete="new-password"
        placeholder="8文字以上"
      />
      <TextField
        label="新しいパスワード（確認用）"
        name="confirmPassword"
        icon={KeyRound}
        type="password"
        required
        minLength={8}
        autoComplete="new-password"
        placeholder="もう一度入力してください"
      />

      <button type="submit" className={`mt-2 w-full ${primaryButtonStyle}`}>
        変更する
      </button>
    </form>
  );
}
