import { NextRequest } from 'next/server';
import bcrypt from 'bcrypt';
import {
  badRequest,
  messageResponse,
  notFound,
  readJsonBody,
  withAuth,
} from '@/lib/server/apiResponse';
import { findPasswordHash, updatePasswordHash } from '@/lib/server/repositories/userRepository';
import { parsePasswordChangeInput } from '@/lib/server/userRequest';

// ユーザーのパスワードを変更
export function PUT(request: NextRequest) {
  return withAuth('パスワード変更エラー', async (user) => {
    // 入力チェック
    const result = parsePasswordChangeInput(await readJsonBody(request));
    if (!result.ok) return badRequest(result.message);
    const { oldPassword, newPassword } = result.input;

    // 現在のパスワードを取得
    const oldHash = await findPasswordHash(user.userId);
    if (!oldHash) return notFound('ユーザー情報が見つかりません。');

    // 現在のパスワードが正しいかチェック
    const passwordMatch = await bcrypt.compare(oldPassword, oldHash);
    if (!passwordMatch) return badRequest('現在のパスワードが正しくありません。');

    // 新しいパスワードをハッシュ化して更新
    await updatePasswordHash(user.userId, await bcrypt.hash(newPassword, 10));

    return messageResponse('パスワードを変更しました。');
  });
}
