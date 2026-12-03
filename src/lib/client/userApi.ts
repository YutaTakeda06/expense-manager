import 'client-only';
import { apiRequest } from '@/lib/client/apiClient';

// ログイン（成功するとサーバーがログイン状態のクッキーを設定する）
export async function login(email: string, password: string): Promise<void> {
  await apiRequest('/api/auth/login', { method: 'POST', body: { email, password } });
}

// 会員登録
export async function registerUser(input: {
  name: string;
  email: string;
  password: string;
}): Promise<void> {
  await apiRequest('/api/users', { method: 'POST', body: input });
}

// 会員情報（氏名・メールアドレス）を更新
export async function updateUser(input: { name: string; email: string }): Promise<void> {
  await apiRequest('/api/users', { method: 'PUT', body: input });
}

// パスワードを変更
export async function changePassword(oldPassword: string, newPassword: string): Promise<void> {
  await apiRequest('/api/users/password', { method: 'PUT', body: { oldPassword, newPassword } });
}
