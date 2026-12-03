'use client'; // クライアント（ブラウザ）側で動作

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { KeyRound, Lock } from 'lucide-react';
import FormError from '@/components/common/FormError';
import TextField from '@/components/common/TextField';
import { getErrorMessage } from '@/lib/client/apiClient';
import { changePassword } from '@/lib/client/userApi';
import { primaryButtonStyle } from '@/lib/shared/styles';
import { PASSWORD_MIN_LENGTH } from '@/lib/shared/validationRules';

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
      await changePassword(oldPassword, newPassword);
      // 変更成功時はマイページへ
      router.push('/account?password-changed=1');
    } catch (error) {
      // 変更失敗時はエラー情報を表示
      setErrorMessage(getErrorMessage(error));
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
        minLength={PASSWORD_MIN_LENGTH}
        autoComplete="new-password"
        placeholder={`${PASSWORD_MIN_LENGTH}文字以上`}
      />
      <TextField
        label="新しいパスワード（確認用）"
        name="confirmPassword"
        icon={KeyRound}
        type="password"
        required
        minLength={PASSWORD_MIN_LENGTH}
        autoComplete="new-password"
        placeholder="もう一度入力してください"
      />

      <button type="submit" className={`mt-2 w-full ${primaryButtonStyle}`}>
        変更する
      </button>
    </form>
  );
}
