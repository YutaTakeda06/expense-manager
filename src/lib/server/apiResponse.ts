import 'server-only';
import { NextResponse } from 'next/server';
import { getAuthUser, type AuthUser } from '@/lib/server/auth';

// メッセージだけの JSON レスポンス
export function messageResponse(message: string, status = 200) {
  return NextResponse.json({ message }, { status });
}

// 400：入力値が正しくない
export const badRequest = (message: string) => messageResponse(message, 400);

// 404：対象のデータが無い
export const notFound = (message: string) => messageResponse(message, 404);

// 409：他のデータと矛盾する（同じ名前がある・使用中で削除できない など）
export const conflict = (message: string) => messageResponse(message, 409);

// API の共通処理：想定外のエラー（DB の接続失敗など）はログに出して 500 を返す
// label はログに出すエラーの名前（例：'予算取得エラー'）
export async function withErrorHandling(
  label: string,
  handler: () => Promise<Response>,
): Promise<Response> {
  try {
    return await handler();
  } catch (err) {
    console.error(`${label}：`, err);
    return messageResponse('サーバーエラーが発生しました。', 500);
  }
}

// ログイン必須の API の共通処理：未ログインなら 401 を返し、ログイン中なら handler にユーザーを渡す
export function withAuth(
  label: string,
  handler: (user: AuthUser) => Promise<Response>,
): Promise<Response> {
  return withErrorHandling(label, async () => {
    const user = await getAuthUser();
    if (!user) {
      return messageResponse('ログインしてください。', 401);
    }
    return handler(user);
  });
}
