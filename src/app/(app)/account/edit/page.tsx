import type { Metadata } from 'next';
import { UserPen } from 'lucide-react';
import BackLink from '@/components/common/BackLink';
import FormCard from '@/components/common/FormCard';
import UserEditForm from '@/app/(app)/account/edit/UserEditForm';
import { getAuthUser } from '@/lib/server/auth';

// タブのタイトル（後ろに「 | アプリ名」が付く）
export const metadata: Metadata = { title: '会員情報の編集' };

// 会員情報の編集ページ
export default async function UserEditPage() {
  // 会員情報を取得
  const user = await getAuthUser();
  if (!user) {
    return <p className="mt-10 text-center">ログインしてください。</p>;
  }

  return (
    <main className="mx-auto max-w-md px-4 py-10">
      <BackLink href="/account" label="マイページに戻る" />
      <FormCard
        icon={UserPen}
        title="会員情報の編集"
        description="氏名とメールアドレスを変更できます"
      >
        <UserEditForm initialValues={{ name: user.name, email: user.email }} />
      </FormCard>
    </main>
  );
}
