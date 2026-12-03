import { NextRequest } from 'next/server';
import bcrypt from 'bcrypt';
import { badRequest, messageResponse, notFound, withAuth } from '@/lib/server/apiResponse';
import { executeQuery } from '@/lib/server/db';
import { parsePasswordChangeInput } from '@/lib/server/userRequest';

// ユーザーのパスワードを変更
export function PUT(request: NextRequest) {
  return withAuth('パスワード変更エラー', async (user) => {
    // 入力チェック
    const result = parsePasswordChangeInput(await request.json());
    if (!result.ok) return badRequest(result.message);
    const { oldPassword, newPassword } = result.input;

    // 現在のパスワードを取得
    const rows = await executeQuery<{ password: string }>(
      'SELECT password FROM users WHERE id = ?',
      [user.userId],
    );
    const oldHashed = rows[0]?.password;
    if (!oldHashed) return notFound('ユーザー情報が見つかりません。');

    // 現在のパスワードが正しいかチェック
    const passwordMatch = await bcrypt.compare(oldPassword, oldHashed);
    if (!passwordMatch) return badRequest('現在のパスワードが正しくありません。');

    // 新しいパスワードをハッシュ化して更新
    const newHashed = await bcrypt.hash(newPassword, 10);
    await executeQuery('UPDATE users SET password = ? WHERE id = ?', [newHashed, user.userId]);

    return messageResponse('パスワードを変更しました。');
  });
}
