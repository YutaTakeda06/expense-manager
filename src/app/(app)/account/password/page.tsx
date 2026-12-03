import Link from 'next/link';
import { linkStyle } from '@/lib/formStyles';
import PasswordChangeForm from '@/app/(app)/account/password/PasswordChangeForm';

// パスワード変更ページ
export default function PasswordChangePage() {
  return (
    <main className="max-w-md mx-auto py-10">
      <div className="my-4">
        <Link href="/account" className={linkStyle}>
          ← マイページに戻る
        </Link>
      </div>
      <h1 className="text-center mb-6">パスワード変更</h1>
      <PasswordChangeForm />
    </main>
  );
}
