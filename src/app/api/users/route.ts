import { NextRequest } from 'next/server';
import bcrypt from 'bcrypt';
import { badRequest, messageResponse, withAuth, withErrorHandling } from '@/lib/server/apiResponse';
import { setAuthCookie } from '@/lib/server/auth';
import { executeMutation, executeQuery } from '@/lib/server/db';
import { generateToken } from '@/lib/server/jwt';
import { parseProfileInput, parseRegisterInput } from '@/lib/server/userRequest';

// 新規ユーザーのデータを登録
export function POST(request: NextRequest) {
  return withErrorHandling('会員登録エラー', async () => {
    // 入力チェック
    const result = parseRegisterInput(await request.json());
    if (!result.ok) return badRequest(result.message);
    const { name, email, password } = result.input;

    // メールアドレスの重複チェック
    const existingUser = await executeQuery<{ count: number }>(
      'SELECT COUNT(*) AS count FROM users WHERE email = ?',
      [email],
    );
    if (existingUser[0]?.count > 0) {
      return badRequest('このメールアドレスは既に登録されています。');
    }

    // パスワードをハッシュ化して、ユーザー情報をusersテーブルに追加
    const hashed = await bcrypt.hash(password, 10);
    const { insertId } = await executeMutation(
      'INSERT INTO users (name, email, password, enabled) VALUES (?, ?, ?, true);',
      [name, email, hashed],
    );

    // 登録したユーザーでログイン状態にする（トークンをクッキーに設定）
    const token = await generateToken({ userId: insertId, name, email });
    const response = messageResponse('会員登録が完了しました。', 201);
    setAuthCookie(response, token);

    return response;
  });
}

// ユーザー情報の更新（氏名とメールアドレスのみ）
export function PUT(request: NextRequest) {
  return withAuth('会員情報更新エラー', async (user) => {
    // 入力チェック
    const result = parseProfileInput(await request.json());
    if (!result.ok) return badRequest(result.message);
    const { name, email } = result.input;

    // メールアドレスの重複チェック（自分自身は除外）
    const existingUser = await executeQuery<{ count: number }>(
      'SELECT COUNT(*) AS count FROM users WHERE email = ? AND id != ?',
      [email, user.userId],
    );
    if (existingUser[0]?.count > 0) {
      return badRequest('このメールアドレスは既に使用されています。');
    }

    // ユーザー情報を更新
    await executeQuery('UPDATE users SET name = ?, email = ? WHERE id = ?;', [
      name,
      email,
      user.userId,
    ]);

    // 更新後のユーザー情報でJWTトークンを再発行し、クッキーに設定
    const newToken = await generateToken({ userId: user.userId, name, email });
    const response = messageResponse('会員情報を編集しました。');
    setAuthCookie(response, newToken);

    return response;
  });
}
