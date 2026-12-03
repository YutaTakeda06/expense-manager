import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcrypt';
import { executeQuery } from '@/lib/db';
import { generateToken } from '@/lib/jwt';
import { setAuthCookie } from '@/lib/auth';

// ログイン処理
export async function POST(request: NextRequest) {
  try {
    // リクエストボディからメールアドレスとパスワードを取得
    const { email, password } = await request.json();

    // 未入力チェック
    if (!email?.trim() || !password?.trim()) {
      return NextResponse.json(
        { message: 'メールアドレスとパスワードを入力してください。' },
        { status: 400 },
      );
    }

    // 入力されたメールアドレスに一致するユーザーを検索
    const users = await executeQuery<{
      id: number;
      name: string;
      email: string;
      password: string;
      is_admin: boolean;
    }>('SELECT * FROM users WHERE email = ? AND enabled = TRUE', [email]);

    const user = users[0];
    if (!user) {
      // 該当ユーザーが存在しない
      return NextResponse.json(
        { message: 'メールアドレスまたはパスワードが違います。' },
        { status: 401 },
      );
    }

    // パスワード比較
    const passwordMatch = await bcrypt.compare(password, user.password);
    if (!passwordMatch) {
      return NextResponse.json(
        { message: 'メールアドレスまたはパスワードが違います。' },
        { status: 401 },
      );
    }

    // 認証成功
    // トークンを生成（使いたいユーザー情報をペイロードに含める）
    const token = await generateToken({
      userId: user.id,
      name: user.name,
      email: user.email,
      isAdmin: user.is_admin,
    });

    const response = NextResponse.json({ message: 'ログイン成功' });
    setAuthCookie(response, token);

    return response; // クッキーを設定したレスポンスを返す
  } catch (error) {
    console.error('ログインAPIエラー：', error);
    return NextResponse.json({ message: 'サーバーエラーが発生しました。' }, { status: 500 });
  }
}
