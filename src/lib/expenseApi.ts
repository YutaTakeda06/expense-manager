import type { EntryFormValues, EntryType } from '@/types/entry';

// 予算・支出の API のパス
const ENTRY_API_PATH: Record<EntryType, string> = {
  budget: '/api/budgets',
  expense: '/api/expenses',
};

// API にリクエストを送り、失敗したら API のエラーメッセージで例外を投げる
async function request<T>(path: string, method: string, body?: unknown): Promise<T> {
  const res = await fetch(path, {
    method,
    headers: body !== undefined ? { 'Content-Type': 'application/json' } : undefined,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    throw new Error(data.message ?? '保存に失敗しました。');
  }

  return data as T;
}

// 予算・支出を追加し、追加したIDを返す
export async function createEntry(
  type: EntryType,
  date: string,
  values: EntryFormValues,
): Promise<number> {
  const { id } = await request<{ id: number }>(ENTRY_API_PATH[type], 'POST', {
    date,
    ...values,
  });
  return id;
}

// 予算・支出を更新
export async function updateEntry(
  type: EntryType,
  id: number,
  date: string,
  values: EntryFormValues,
): Promise<void> {
  await request(`${ENTRY_API_PATH[type]}/${id}`, 'PUT', { date, ...values });
}

// 予算・支出を削除
export async function deleteEntry(type: EntryType, id: number): Promise<void> {
  await request(`${ENTRY_API_PATH[type]}/${id}`, 'DELETE');
}

// カテゴリを追加し、追加したIDを返す
export async function createCategory(categoryName: string): Promise<number> {
  const { id } = await request<{ id: number }>('/api/categories', 'POST', {
    categoryName,
  });
  return id;
}

// カテゴリ名を更新
export async function updateCategory(id: number, categoryName: string): Promise<void> {
  await request(`/api/categories/${id}`, 'PUT', { categoryName });
}

// カテゴリを削除
export async function deleteCategory(id: number): Promise<void> {
  await request(`/api/categories/${id}`, 'DELETE');
}

// 予備費を登録・更新（month は 'YYYY-MM'）
export async function saveReserveBudget(month: string, amount: number): Promise<void> {
  await request('/api/reserveBudgets', 'PUT', { month, amount });
}
