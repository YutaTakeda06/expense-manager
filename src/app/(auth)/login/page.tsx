import Link from 'next/link';
import { LogIn } from 'lucide-react';
import FormCard from '@/components/common/FormCard';
import LoginForm from '@/app/(auth)/login/LoginForm';
import { linkStyle } from '@/lib/shared/styles';

// ログインページ
export default function LoginPage() {
  return (
    <>
      <FormCard
        icon={LogIn}
        title="ログイン"
        description="メールアドレスとパスワードを入力してください"
      >
        <LoginForm />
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
