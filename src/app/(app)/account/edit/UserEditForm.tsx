'use client'; // クライアント（ブラウザ）側で動作

import UserForm from '@/components/UserForm';
import { useRouter } from 'next/navigation';
import { useAsyncAction } from '@/hooks/useAsyncAction';
import { updateUser } from '@/lib/client/userApi';

interface Props {
  initialValues: { name: string; email: string };
}

// 会員編集フォーム
export default function UserEditForm({ initialValues }: Props) {
  const router = useRouter();
  // 送信処理（送信中はボタンを押せなくし、失敗したら errorMessage に入れて表示する）
  const { isSubmitting, errorMessage, setErrorMessage, run } = useAsyncAction();

  // フォーム送信時のイベントハンドラ
  const handleSubmit = async (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault(); // デフォルトの送信動作をキャンセル

    const formData = new FormData(e.currentTarget);
    const name = formData.get('name') as string;
    const email = formData.get('email') as string;

    // 入力チェック
    if (!name?.trim() || !email?.trim()) {
      setErrorMessage('すべての項目を入力してください。');
      return;
    }

    const ok = await run(() => updateUser({ name, email }));
    if (!ok) return;

    // 更新成功時はマイページへ
    router.push('/account?edited=1');
  };

  return (
    <UserForm
      onSubmit={handleSubmit}
      initialValues={initialValues}
      errorMessage={errorMessage}
      isSubmitting={isSubmitting}
      submitLabel="更新する"
    />
  );
}
