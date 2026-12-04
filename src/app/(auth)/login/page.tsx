import type { Metadata } from 'next';
import Link from 'next/link';
import { LogIn } from 'lucide-react';
import FormCard from '@/components/common/FormCard';
import LoginForm from '@/app/(auth)/login/LoginForm';
import { getSafeRedirectPath } from '@/lib/shared/appPages';
import { linkStyle } from '@/lib/shared/styles';

// タブのタイトル（後ろに「 | アプリ名」が付く）
export const metadata: Metadata = { title: 'ログイン' };

// ログインページ
// ・?redirect=...：ログイン後に戻る画面（アプリ内のログイン後の画面だけ許可する）
// ・?expired=1：ログインの有効期限が切れて移動してきた
export default async function LoginPage({ searchParams }: PageProps<'/login'>) {
  const query = await searchParams;
  const redirectTo = getSafeRedirectPath(query.redirect);
  const isExpired = query.expired === '1';

  return (
    <>
      <FormCard
        icon={LogIn}
        title="ログイン"
        description="メールアドレスとパスワードを入力してください"
      >
        <LoginForm redirectTo={redirectTo} isExpired={isExpired} />
      </FormCard>
      <p className="mt-6 text-center text-sm text-gray-600">
        アカウントをお持ちでない方は
        <Link href="/register" className={`ml-1 ${linkStyle}`}>
          会員登録
        </Link>
      </p>
    </>
  );
}
