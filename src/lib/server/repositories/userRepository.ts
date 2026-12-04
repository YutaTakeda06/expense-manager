import 'server-only';
import { executeMutation, executeQuery } from '@/lib/server/db';

// users テーブルの読み書き（SQL と DB の列名はこのファイルの中だけで扱う）

// ログインの確認に使うユーザー情報（パスワードはハッシュ化された値）
export type UserWithPassword = {
  id: number;
  name: string;
  email: string;
  passwordHash: string;
};

// 有効なユーザーをメールアドレスで探す（見つからなければ null）
export async function findEnabledUserByEmail(email: string): Promise<UserWithPassword | null> {
  const rows = await executeQuery<{ id: number; name: string; email: string; password: string }>(
    'SELECT id, name, email, password FROM users WHERE email = ? AND enabled = TRUE;',
    [email],
  );
  const row = rows[0];
  return row ? { id: row.id, name: row.name, email: row.email, passwordHash: row.password } : null;
}

// メールアドレスが使われているか（excludeUserId を渡すと、そのユーザーは除く）
export async function isEmailTaken(email: string, excludeUserId?: number): Promise<boolean> {
  const rows = await executeQuery<{ count: number }>(
    'SELECT COUNT(*) AS count FROM users WHERE email = ? AND id != ?;',
    [email, excludeUserId ?? 0],
  );
  return (rows[0]?.count ?? 0) > 0;
}

// ユーザーを追加し、追加した ID を返す
export async function insertUser(user: {
  name: string;
  email: string;
  passwordHash: string;
}): Promise<number> {
  const { insertId } = await executeMutation(
    'INSERT INTO users (name, email, password, enabled) VALUES (?, ?, ?, TRUE);',
    [user.name, user.email, user.passwordHash],
  );
  return insertId;
}

// 氏名・メールアドレスを更新する（ユーザーが無ければ false）
export async function updateUserProfile(id: number, name: string, email: string): Promise<boolean> {
  const { affectedRows } = await executeMutation(
    'UPDATE users SET name = ?, email = ? WHERE id = ?;',
    [name, email, id],
  );
  return affectedRows > 0;
}

// ハッシュ化されたパスワードを取得する（ユーザーが無ければ null）
export async function findPasswordHash(id: number): Promise<string | null> {
  const rows = await executeQuery<{ password: string }>(
    'SELECT password FROM users WHERE id = ?;',
    [id],
  );
  return rows[0]?.password ?? null;
}

// パスワード（ハッシュ化済み）を更新する
export async function updatePasswordHash(id: number, passwordHash: string): Promise<void> {
  await executeMutation('UPDATE users SET password = ? WHERE id = ?;', [passwordHash, id]);
}
