import UserRegisterForm from '@/app/register/UserRegisterForm';

// 会員登録ページ
export default function UserRegisterPage() {
  return (
    <main className="max-w-md mx-auto py-10">
      <h1 className="text-center mb-4">会員登録</h1>
      <UserRegisterForm />
    </main>
  );
}
