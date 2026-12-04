'use client'; // クライアント（ブラウザ）側で動作

import { useRouter } from 'next/navigation';
import { KeyRound, Lock } from 'lucide-react';
import FormError from '@/components/common/FormError';
import SubmitButton from '@/components/common/SubmitButton';
import TextField from '@/components/common/TextField';
import { useAsyncAction } from '@/hooks/useAsyncAction';
import { changePassword } from '@/lib/client/userApi';
import { PASSWORD_MIN_LENGTH } from '@/lib/shared/validationRules';

// パスワード変更フォーム
export default function PasswordChangeForm() {
  const router = useRouter();
  // 送信処理（送信中はボタンを押せなくし、失敗したら errorMessage に入れて表示する）
  const { isSubmitting, errorMessage, setErrorMessage, run } = useAsyncAction();

  const handleSubmit = async (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault(); // デフォルトの送信動作をキャンセル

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

    const ok = await run(() => changePassword(oldPassword, newPassword));
    if (!ok) return;

    // 変更成功時はマイページへ
    router.push('/account?password-changed=1');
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

      <SubmitButton label="変更する" isSubmitting={isSubmitting} />
    </form>
  );
}
