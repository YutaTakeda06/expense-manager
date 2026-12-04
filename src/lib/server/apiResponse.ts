import 'server-only';
import { NextResponse } from 'next/server';
import { getAuthUser, type AuthUser } from '@/lib/server/auth';
import {
  SERVER_ERROR_MESSAGE,
  UNAUTHORIZED_CODE,
  UNAUTHORIZED_MESSAGE,
} from '@/lib/shared/apiErrors';

// メッセージだけの JSON レスポンス（code は画面側で処理を分けたいときだけ付ける）
export function messageResponse(message: string, status = 200, code?: string) {
  return NextResponse.json(code ? { message, code } : { message }, { status });
}

// 400：入力値が正しくない
export const badRequest = (message: string) => messageResponse(message, 400);

// 404：対象のデータが無い
export const notFound = (message: string) => messageResponse(message, 404);

// 409：他のデータと矛盾する（同じ名前がある・使用中で削除できない など）
export const conflict = (message: string) => messageResponse(message, 409);

// 処理の途中で投げると、そのステータスとメッセージのレスポンスになるエラー
// （withErrorHandling で受け取ってレスポンスにする。想定外のエラーとは区別してログに出さない）
export class ApiError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

// リクエストの本文（JSON）を読み取る（JSON として読めなければ 400 にする）
export async function readJsonBody(request: Request): Promise<unknown> {
  try {
    return await request.json();
  } catch {
    throw new ApiError(400, 'リクエストの形式が正しくありません（JSON として読み取れません）。');
  }
}

// API の共通処理
// ・ApiError はそのステータスとメッセージで返す
// ・想定外のエラー（DB の接続失敗など）はログに出して 500 を返す（詳細は画面に出さない）
// label はログに出すエラーの名前（例：'予算取得エラー'）
export async function withErrorHandling(
  label: string,
  handler: () => Promise<Response>,
): Promise<Response> {
  try {
    return await handler();
  } catch (err) {
    if (err instanceof ApiError) {
      return messageResponse(err.message, err.status);
    }

    console.error(`${label}：`, err);
    return messageResponse(SERVER_ERROR_MESSAGE, 500);
  }
}

// ログイン必須の API の共通処理：未ログインなら 401 を返し、ログイン中なら handler にユーザーを渡す
// ※401 には UNAUTHORIZED_CODE を付け、画面側がログインページへ移動できるようにする
export function withAuth(
  label: string,
  handler: (user: AuthUser) => Promise<Response>,
): Promise<Response> {
  return withErrorHandling(label, async () => {
    const user = await getAuthUser();
    if (!user) {
      return messageResponse(UNAUTHORIZED_MESSAGE, 401, UNAUTHORIZED_CODE);
    }
    return handler(user);
  });
}
