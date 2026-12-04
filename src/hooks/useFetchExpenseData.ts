'use client';

import { useApiData } from '@/hooks/useApiData';
import type { Budget } from '@/types/budget';
import type { Category } from '@/types/category';
import type { Expense } from '@/types/expense';
import type { ReserveBudget } from '@/types/reserveBudget';

// API は画面で使う形（camelCase）で返すので、一覧はそのまま使う
// ※useApiData に渡す変換関数は、コンポーネントの外で定義した同じ関数にする（毎回取得し直さないため）
const asIs = <T>(rows: T[]) => rows;

// 予備費は「YYYY-MM」をキーにした形に変換（月から金額をすぐ引けるようにする）
const toReserveBudgetValues = (rows: ReserveBudget[]): Record<string, number> =>
  Object.fromEntries(rows.map((row) => [row.month, row.amount]));

// ---- 1種類ずつ取得するフック ----

export const useCategories = () => useApiData<Category, Category[]>('/api/categories', asIs, []);
export const useBudgets = () => useApiData<Budget, Budget[]>('/api/budgets', asIs, []);
export const useExpenses = () => useApiData<Expense, Expense[]>('/api/expenses', asIs, []);
export const useReserveBudgets = () => useApiData('/api/reserveBudgets', toReserveBudgetValues, {});

// 1種類分の読み込みの状態
type LoadStatus = { isLoading: boolean; loadError: string | null; reload: () => void };

// 読み込み中・失敗の状態をまとめる（どれか1つでも読み込み中・失敗ならその状態）
// reload は失敗したものだけを読み込み直す
export function combineLoadStatus(...results: LoadStatus[]) {
  return {
    isLoading: results.some((result) => result.isLoading),
    loadError: results.find((result) => result.loadError)?.loadError ?? null,
    reload: () => results.filter((result) => result.loadError).forEach((result) => result.reload()),
  };
}

// 画面を開いたときに、カテゴリ・予算・支出・予備費をまとめて API から取得する
// ※データは呼び出した画面ごとに持つ（画面を移ると API から読み直す）
export function useFetchExpenseData() {
  const categories = useCategories();
  const budgets = useBudgets();
  const expenses = useExpenses();
  const reserveBudgets = useReserveBudgets();

  return {
    ...combineLoadStatus(categories, budgets, expenses, reserveBudgets),
    categories: categories.data,
    setCategories: categories.setData,
    budgetList: budgets.data,
    setBudgetList: budgets.setData,
    expenseList: expenses.data,
    setExpenseList: expenses.setData,
    reserveBudgetValues: reserveBudgets.data,
    setReserveBudgetValues: reserveBudgets.setData,
  };
}
