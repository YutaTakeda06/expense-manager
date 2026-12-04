import { createEntryItemHandlers } from '@/lib/server/entryHandlers';

// 予算の更新・削除（処理は予算・支出で共通）
const handlers = createEntryItemHandlers('budget');

export const PUT = handlers.PUT;
export const DELETE = handlers.DELETE;
