import type { Metadata } from 'next';
import { KeyRound } from 'lucide-react';
import BackLink from '@/components/common/BackLink';
import FormCard from '@/components/common/FormCard';
import { PASSWORD_MIN_LENGTH } from '@/lib/shared/validationRules';
import PasswordChangeForm from '@/app/(app)/account/password/PasswordChangeForm';

// タブのタイトル（後ろに「 | アプリ名」が付く）
export const metadata: Metadata = { title: 'パスワード変更' };

// パスワード変更ページ
export default function PasswordChangePage() {
  return (
    <main className="mx-auto max-w-md px-4 py-10">
      <BackLink href="/account" label="マイページに戻る" />
      <FormCard
        icon={KeyRound}
        title="パスワード変更"
        description={`新しいパスワードは${PASSWORD_MIN_LENGTH}文字以上で入力してください`}
      >
        <PasswordChangeForm />
      </FormCard>
    </main>
  );
}
