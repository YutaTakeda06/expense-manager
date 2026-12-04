import { createEntryCollectionHandlers } from '@/lib/server/entryHandlers';

// 支出の一覧の取得・追加（処理は予算・支出で共通）
const handlers = createEntryCollectionHandlers('expense');

export const GET = handlers.GET;
export const POST = handlers.POST;
