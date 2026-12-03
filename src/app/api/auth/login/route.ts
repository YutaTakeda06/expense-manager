import { NextRequest } from 'next/server';
import bcrypt from 'bcrypt';
import { badRequest, messageResponse, withErrorHandling } from '@/lib/server/apiResponse';
import { setAuthCookie } from '@/lib/server/auth';
import { executeQuery } from '@/lib/server/db';
import { generateToken } from '@/lib/server/jwt';
import { parseLoginInput } from '@/lib/server/userRequest';

// メールアドレスかパスワードが違うときのメッセージ（どちらが違うかは教えない）
const LOGIN_FAILED_MESSAGE = 'メールアドレスまたはパスワードが違います。';

// ログイン処理
export function POST(request: NextRequest) {
  return withErrorHandling('ログインAPIエラー', async () => {
    // 入力チェック
    const result = parseLoginInput(await request.json());
    if (!result.ok) return badRequest(result.message);
    const { email, password } = result.input;

    // 入力されたメールアドレスに一致するユーザーを検索
    const users = await executeQuery<{
      id: number;
      name: string;
      email: string;
      password: string;
    }>('SELECT id, name, email, password FROM users WHERE email = ? AND enabled = TRUE', [email]);

    // ユーザーが存在しない、またはパスワードが違う
    const user = users[0];
    if (!user || !(await bcrypt.compare(password, user.password))) {
      return messageResponse(LOGIN_FAILED_MESSAGE, 401);
    }

    // 認証成功：トークンを生成（使いたいユーザー情報をペイロードに含める）してクッキーに設定
    const token = await generateToken({ userId: user.id, name: user.name, email: user.email });
    const response = messageResponse('ログイン成功');
    setAuthCookie(response, token);

    return response;
  });
}
