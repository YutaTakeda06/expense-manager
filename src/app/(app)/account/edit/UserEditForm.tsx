'use client'; // クライアント（ブラウザ）側で動作

import UserForm from '@/components/UserForm';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { getErrorMessage } from '@/lib/client/apiClient';
import { updateUser } from '@/lib/client/userApi';

interface Props {
  initialValues: { name: string; email: string };
}

// 会員編集フォーム
export default function UserEditForm({ initialValues }: Props) {
  const router = useRouter();
  const [errorMessage, setErrorMessage] = useState(''); // エラーメッセージ

  // フォーム送信時のイベントハンドラ
  const handleSubmit = async (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault(); // デフォルトの送信動作をキャンセル
    setErrorMessage(''); // 送信前にエラーをクリア

    const formData = new FormData(e.currentTarget);
    const name = formData.get('name') as string;
    const email = formData.get('email') as string;

    // 入力チェック
    if (!name?.trim() || !email?.trim()) {
      setErrorMessage('すべての項目を入力してください。');
      return;
    }

    try {
      await updateUser({ name, email });
      // 更新成功時はマイページへ
      router.push('/account?edited=1');
    } catch (error) {
      // 更新失敗時はエラー情報を表示
      setErrorMessage(getErrorMessage(error));
    }
  };

  return (
    <UserForm
      onSubmit={handleSubmit}
      initialValues={initialValues}
      errorMessage={errorMessage}
      submitLabel="更新する"
    />
  );
}
