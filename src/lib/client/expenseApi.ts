import 'client-only';
import { apiRequest } from '@/lib/client/apiClient';
import type { EntryFormValues, EntryType } from '@/types/entry';

// 予算・支出の API のパス
const ENTRY_API_PATH: Record<EntryType, string> = {
  budget: '/api/budgets',
  expense: '/api/expenses',
};

// 予算・支出を追加し、追加したIDを返す
export async function createEntry(
  type: EntryType,
  date: string,
  values: EntryFormValues,
): Promise<number> {
  const { id } = await apiRequest<{ id: number }>(ENTRY_API_PATH[type], {
    method: 'POST',
    body: { date, ...values },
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
  await apiRequest(`${ENTRY_API_PATH[type]}/${id}`, { method: 'PUT', body: { date, ...values } });
}

// 予算・支出を削除
export async function deleteEntry(type: EntryType, id: number): Promise<void> {
  await apiRequest(`${ENTRY_API_PATH[type]}/${id}`, { method: 'DELETE' });
}

// カテゴリを追加し、追加したIDを返す
export async function createCategory(categoryName: string): Promise<number> {
  const { id } = await apiRequest<{ id: number }>('/api/categories', {
    method: 'POST',
    body: { categoryName },
  });
  return id;
}

// カテゴリ名を更新
export async function updateCategory(id: number, categoryName: string): Promise<void> {
  await apiRequest(`/api/categories/${id}`, { method: 'PUT', body: { categoryName } });
}

// カテゴリを削除
export async function deleteCategory(id: number): Promise<void> {
  await apiRequest(`/api/categories/${id}`, { method: 'DELETE' });
}

// 予備費を登録・更新（month は 'YYYY-MM'）
export async function saveReserveBudget(month: string, amount: number): Promise<void> {
  await apiRequest('/api/reserveBudgets', { method: 'PUT', body: { month, amount } });
}
