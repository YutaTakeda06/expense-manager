import LoginForm from '@/app/login/LoginForm';

// ログインページ
export default function LoginPage() {
  return (
    <main className="max-w-md mx-auto py-10">
      <h1 className="text-center mb-6">ログイン</h1>
      <LoginForm />
    </main>
  );
}
