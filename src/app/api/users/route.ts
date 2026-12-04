import { NextRequest } from 'next/server';
import bcrypt from 'bcrypt';
import {
  badRequest,
  conflict,
  messageResponse,
  notFound,
  readJsonBody,
  withAuth,
  withErrorHandling,
} from '@/lib/server/apiResponse';
import { setAuthCookie } from '@/lib/server/auth';
import { getMysqlErrno, MYSQL_ERROR_DUPLICATE_ENTRY } from '@/lib/server/db';
import { generateToken } from '@/lib/server/jwt';
import {
  insertUser,
  isEmailTaken,
  updateUserProfile,
} from '@/lib/server/repositories/userRepository';
import { parseProfileInput, parseRegisterInput } from '@/lib/server/userRequest';

// メールアドレスが他のユーザーと重複したときのメッセージ
const EMAIL_TAKEN_MESSAGE =
  'このメールアドレスは既に使用されています。別のメールアドレスを入力してください。';

// メールアドレスの重複（UNIQUE 制約違反）なら 409 のレスポンスを返す。それ以外のエラーはそのまま投げる
// ※事前に重複チェックをしていても、同時に登録された場合はここで検出する
function conflictIfEmailTaken(err: unknown) {
  if (getMysqlErrno(err) === MYSQL_ERROR_DUPLICATE_ENTRY) {
    return conflict(EMAIL_TAKEN_MESSAGE);
  }
  throw err; // それ以外は withErrorHandling で 500 にする
}

// 新規ユーザーのデータを登録
export function POST(request: NextRequest) {
  return withErrorHandling('会員登録エラー', async () => {
    // 入力チェック
    const result = parseRegisterInput(await readJsonBody(request));
    if (!result.ok) return badRequest(result.message);
    const { name, email, password } = result.input;

    // メールアドレスの重複チェック
    if (await isEmailTaken(email)) {
      return conflict(EMAIL_TAKEN_MESSAGE);
    }

    // パスワードをハッシュ化して、ユーザーを追加
    const passwordHash = await bcrypt.hash(password, 10);
    let userId: number;
    try {
      userId = await insertUser({ name, email, passwordHash });
    } catch (err) {
      return conflictIfEmailTaken(err);
    }

    // 登録したユーザーでログイン状態にする（トークンをクッキーに設定）
    const token = await generateToken({ userId, name, email });
    const response = messageResponse('会員登録が完了しました。', 201);
    setAuthCookie(response, token);

    return response;
  });
}

// ユーザー情報の更新（氏名とメールアドレスのみ）
export function PUT(request: NextRequest) {
  return withAuth('会員情報更新エラー', async (user) => {
    // 入力チェック
    const result = parseProfileInput(await readJsonBody(request));
    if (!result.ok) return badRequest(result.message);
    const { name, email } = result.input;

    // メールアドレスの重複チェック（自分自身は除外）
    if (await isEmailTaken(email, user.userId)) {
      return conflict(EMAIL_TAKEN_MESSAGE);
    }

    try {
      // ユーザーが削除されていた場合は 404
      const updated = await updateUserProfile(user.userId, name, email);
      if (!updated) return notFound('ユーザー情報が見つかりません。もう一度ログインしてください。');
    } catch (err) {
      return conflictIfEmailTaken(err);
    }

    // 更新後のユーザー情報でJWTトークンを再発行し、クッキーに設定
    const newToken = await generateToken({ userId: user.userId, name, email });
    const response = messageResponse('会員情報を編集しました。');
    setAuthCookie(response, newToken);

    return response;
  });
}
