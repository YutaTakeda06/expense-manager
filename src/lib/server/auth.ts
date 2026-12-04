import 'server-only';
import { cookies } from 'next/headers';
import type { NextResponse } from 'next/server';
import { verifyToken } from '@/lib/server/jwt';

// 認証済みユーザーの型定義
export type AuthUser = {
  userId: number;
  name: string;
  email: string;
};

// JWTの認証に用いるトークン名
export const AUTH_TOKEN = 'authToken';

// 認証済みユーザーの情報を取得
export async function getAuthUser(): Promise<AuthUser | null> {
  const cookieStore = await cookies(); // クッキーを非同期で取得
  const token = cookieStore.get(AUTH_TOKEN)?.value;
  if (!token) {
    // トークンが存在しない
    return null;
  }

  // トークンを検証し、中身（ペイロード）が想定どおりの形かも確認する
  // ※形が違う（古い形式のトークンなど）場合はログインしていない扱いにする
  const payload = await verifyToken(token);
  if (
    !payload ||
    typeof payload.userId !== 'number' ||
    typeof payload.name !== 'string' ||
    typeof payload.email !== 'string'
  ) {
    return null;
  }

  return { userId: payload.userId, name: payload.name, email: payload.email };
}

// レスポンスにトークンのクッキーを設定（ログイン時・会員情報の更新時）
export function setAuthCookie(response: NextResponse, token: string) {
  response.cookies.set({
    name: AUTH_TOKEN,
    value: token,
    httpOnly: true, // JavaScriptからのアクセスを禁止（XSS対策）
    // secureは本番環境のみtrueにする
    secure: process.env.NODE_ENV === 'production', // 暗号化されたHTTPSでのみ送信（盗聴リスク低減）
    sameSite: 'strict', // 別サイトからのリクエスト時にクッキーを送信しない（CSRF対策）
    // maxAgeは秒単位
    maxAge: 60 * 60, // 有効期限（1時間。JWT の有効期限と合わせる）
    path: '/', // 全てのパスでクッキーを利用可能にする
  });
}

// レスポンスでトークンのクッキーを削除（ログアウト時）
export function deleteAuthCookie(response: NextResponse) {
  response.cookies.delete({
    name: AUTH_TOKEN,
    path: '/', // 設定したときのパスと一致させる
  });
}
