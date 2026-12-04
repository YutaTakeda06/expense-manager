import { NextRequest } from 'next/server';
import bcrypt from 'bcrypt';
import {
  badRequest,
  messageResponse,
  readJsonBody,
  withErrorHandling,
} from '@/lib/server/apiResponse';
import { setAuthCookie } from '@/lib/server/auth';
import { generateToken } from '@/lib/server/jwt';
import { findEnabledUserByEmail } from '@/lib/server/repositories/userRepository';
import { parseLoginInput } from '@/lib/server/userRequest';

// メールアドレスかパスワードが違うときのメッセージ（どちらが違うかは教えない）
const LOGIN_FAILED_MESSAGE = 'メールアドレスまたはパスワードが違います。';

// ログイン処理
export function POST(request: NextRequest) {
  return withErrorHandling('ログインAPIエラー', async () => {
    // 入力チェック
    const result = parseLoginInput(await readJsonBody(request));
    if (!result.ok) return badRequest(result.message);
    const { email, password } = result.input;

    // 入力されたメールアドレスに一致するユーザーを検索
    const user = await findEnabledUserByEmail(email);

    // ユーザーが存在しない、またはパスワードが違う
    if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
      return messageResponse(LOGIN_FAILED_MESSAGE, 401);
    }

    // 認証成功：トークンを生成（使いたいユーザー情報をペイロードに含める）してクッキーに設定
    const token = await generateToken({ userId: user.id, name: user.name, email: user.email });
    const response = messageResponse('ログイン成功');
    setAuthCookie(response, token);

    return response;
  });
}
