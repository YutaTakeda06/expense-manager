'use client'; // クライアント（ブラウザ）側で動作

import { useRouter } from 'next/navigation';
import { Lock, Mail } from 'lucide-react';
import FormError from '@/components/common/FormError';
import SubmitButton from '@/components/common/SubmitButton';
import PasswordField from '@/components/common/PasswordField';
import TextField from '@/components/common/TextField';
import { useAsyncAction } from '@/hooks/useAsyncAction';
import { login } from '@/lib/client/userApi';

type LoginFormProps = {
  redirectTo: string; // ログイン後に移動する画面
  isExpired: boolean; // ログインの有効期限が切れて移動してきたか
};

// ログインフォーム
export default function LoginForm({ redirectTo, isExpired }: LoginFormProps) {
  const router = useRouter();
  // 送信処理（送信中はボタンを押せなくし、失敗したら errorMessage に入れて表示する）
  const { isSubmitting, errorMessage, setErrorMessage, run } = useAsyncAction();

  // フォーム送信時のイベントハンドラ
  const handleSubmit = async (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault(); // デフォルトの送信動作をキャンセル

    const formData = new FormData(e.currentTarget);
    const email = formData.get('email') as string;
    const password = formData.get('password') as string;

    // 入力データのバリデーション
    if (!email?.trim() || !password?.trim()) {
      setErrorMessage('メールアドレスとパスワードを入力してください。');
      return;
    }

    const ok = await run(() => login(email, password));
    if (!ok) return;

    // ログイン成功時は元の画面（指定が無ければカレンダー）へ遷移
    router.push(redirectTo);
    router.refresh(); // ログイン状態を反映するため、サーバーの表示を読み直す
  };

  return (
    <form onSubmit={handleSubmit}>
      {/* ログインの有効期限切れのお知らせ（送信してエラーが出たら、そちらを優先して表示） */}
      <FormError
        message={
          errorMessage ||
          (isExpired ? 'ログインの有効期限が切れました。もう一度ログインしてください。' : '')
        }
      />

      <TextField
        label="メールアドレス"
        name="email"
        icon={Mail}
        type="email"
        required
        autoComplete="email"
        placeholder="example@mail.com"
      />
      <PasswordField
        label="パスワード"
        name="password"
        icon={Lock}
        required
        autoComplete="current-password"
        placeholder="パスワードを入力"
      />

      <SubmitButton label="ログイン" isSubmitting={isSubmitting} />
    </form>
  );
}
