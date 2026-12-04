import type { Metadata } from 'next';
import Link from 'next/link';
import { UserPlus } from 'lucide-react';
import FormCard from '@/components/common/FormCard';
import UserRegisterForm from '@/app/(auth)/register/UserRegisterForm';
import { linkStyle } from '@/lib/shared/styles';

// タブのタイトル（後ろに「 | アプリ名」が付く）
export const metadata: Metadata = { title: '会員登録' };

// 会員登録ページ
export default function UserRegisterPage() {
  return (
    <>
      <FormCard
        icon={UserPlus}
        title="会員登録"
        description="必要な情報を入力してアカウントを作成します"
      >
        <UserRegisterForm />
      </FormCard>
      <p className="mt-6 text-center text-sm text-gray-600">
        すでにアカウントをお持ちの方は
        <Link href="/login" className={`ml-1 ${linkStyle}`}>
          ログイン
        </Link>
      </p>
    </>
  );
}
