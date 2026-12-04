import 'server-only';
import { NextResponse, type NextRequest } from 'next/server';
import {
  badRequest,
  messageResponse,
  notFound,
  readJsonBody,
  withAuth,
} from '@/lib/server/apiResponse';
import { parseEntryInput } from '@/lib/server/entryRequest';
import {
  deleteEntry,
  findEntries,
  insertEntry,
  updateEntry,
} from '@/lib/server/repositories/entryRepository';
import { parseId } from '@/lib/server/routeParams';
import { isMonthString } from '@/lib/server/validators';
import { ENTRY_TYPES, type EntryType } from '@/lib/shared/entryTypes';

// 予算・支出の API の処理を作る（予算と支出で同じ処理を使うため、種類を渡して作る）
// ※route.ts からは `export const GET = handlers.GET;` のように使う

// URL の [id] を受け取る API の第2引数
type IdRouteContext = { params: Promise<{ id: string }> };

// 一覧の取得（GET）・追加（POST）：/api/{budgets,expenses}
export function createEntryCollectionHandlers(type: EntryType) {
  const { label } = ENTRY_TYPES[type];

  return {
    // ログイン中のユーザーの一覧を取得
    // ?month=YYYY-MM を付けるとその月の分だけ返す（付けなければ全期間）
    GET(request: NextRequest) {
      return withAuth(`${label}取得エラー`, async (user) => {
        const month = request.nextUrl.searchParams.get('month');
        if (month !== null && !isMonthString(month)) {
          return badRequest('月の指定が正しくありません（YYYY-MM 形式で指定してください）。');
        }

        return NextResponse.json(await findEntries(type, user.userId, month ?? undefined));
      });
    },

    // 追加して、追加した ID を返す
    POST(request: NextRequest) {
      return withAuth(`${label}追加エラー`, async (user) => {
        const result = await parseEntryInput(await readJsonBody(request), user.userId);
        if (!result.ok) return badRequest(result.message);

        const id = await insertEntry(type, user.userId, result.input);
        return NextResponse.json({ id }, { status: 201 });
      });
    },
  };
}

// 更新（PUT）・削除（DELETE）：/api/{budgets,expenses}/[id]
// ※自分のデータだけ変更できるよう、リポジトリ側で user_id でも絞り込んでいる
export function createEntryItemHandlers(type: EntryType) {
  const { label } = ENTRY_TYPES[type];
  const notFoundMessage = `${label}が見つかりません。`;

  return {
    // 更新
    PUT(request: NextRequest, ctx: IdRouteContext) {
      return withAuth(`${label}更新エラー`, async (user) => {
        const id = parseId((await ctx.params).id);
        if (id === null) return notFound(notFoundMessage);

        const result = await parseEntryInput(await readJsonBody(request), user.userId);
        if (!result.ok) return badRequest(result.message);

        const updated = await updateEntry(type, id, user.userId, result.input);
        if (!updated) return notFound(notFoundMessage);

        return messageResponse(`${label}を更新しました。`);
      });
    },

    // 削除
    DELETE(_request: NextRequest, ctx: IdRouteContext) {
      return withAuth(`${label}削除エラー`, async (user) => {
        const id = parseId((await ctx.params).id);
        if (id === null) return notFound(notFoundMessage);

        const deleted = await deleteEntry(type, id, user.userId);
        if (!deleted) return notFound(notFoundMessage);

        return messageResponse(`${label}を削除しました。`);
      });
    },
  };
}
