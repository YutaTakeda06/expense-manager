'use client'; // クライアント（ブラウザ）側で動作

import UserForm from '@/components/UserForm';
import { useRouter } from 'next/navigation';
import { useAsyncAction } from '@/hooks/useAsyncAction';
import { AFTER_LOGIN_PATH } from '@/lib/shared/appPages';
import { registerUser } from '@/lib/client/userApi';

// 会員登録フォーム
export default function UserRegisterForm() {
  const router = useRouter();
  // 送信処理（送信中はボタンを押せなくし、失敗したら errorMessage に入れて表示する）
  const { isSubmitting, errorMessage, setErrorMessage, run } = useAsyncAction();

  // フォーム送信時のイベントハンドラ
  const handleSubmit = async (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault(); // デフォルトの送信動作をキャンセル

    const formData = new FormData(e.currentTarget);
    const name = formData.get('name') as string;
    const email = formData.get('email') as string;
    const password = formData.get('password') as string;
    const confirmPassword = formData.get('confirmPassword') as string;

    // 入力データのバリデーション
    if (!name?.trim() || !email?.trim() || !password?.trim() || !confirmPassword?.trim()) {
      setErrorMessage('すべての項目を入力してください。');
      return;
    }
    if (password !== confirmPassword) {
      setErrorMessage('パスワードが一致しません。');
      return;
    }

    const ok = await run(() => registerUser({ name, email, password }));
    if (!ok) return;

    // 登録成功時（ログイン状態になる）はログイン後の画面（カレンダー）へ遷移
    router.push(AFTER_LOGIN_PATH);
    router.refresh(); // ログイン状態を反映するため、サーバーの表示を読み直す
  };

  return (
    <UserForm
      onSubmit={handleSubmit}
      errorMessage={errorMessage}
      isSubmitting={isSubmitting}
      withPassword={true}
      submitLabel="登録する"
    />
  );
}
