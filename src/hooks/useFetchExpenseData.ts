'use client';

import { useApiData } from '@/hooks/useApiData';
import type { Budget } from '@/types/budget';
import type { Category, CategoryWithUsage } from '@/types/category';
import type { Expense } from '@/types/expense';
import type { ReserveBudget } from '@/types/reserveBudget';

// API は画面で使う形（camelCase）で返すので、一覧はそのまま使う
// ※useApiData に渡す変換関数は、コンポーネントの外で定義した同じ関数にする（毎回取得し直さないため）
const asIs = <T>(rows: T[]) => rows;

// 予備費は「YYYY-MM」をキーにした形に変換（月から金額をすぐ引けるようにする）
const toReserveBudgetValues = (rows: ReserveBudget[]): Record<string, number> =>
  Object.fromEntries(rows.map((row) => [row.month, row.amount]));

// 月（'YYYY-MM'）を指定したときの API のパス（指定しなければ全期間）
const withMonth = (path: string, month?: string) => (month ? `${path}?month=${month}` : path);

// ---- 1種類ずつ取得するフック ----

export const useCategories = () => useApiData<Category, Category[]>('/api/categories', asIs, []);
// 使用件数付き（カテゴリ管理用。API は常に件数も返している）
export const useCategoriesWithUsage = () =>
  useApiData<CategoryWithUsage, CategoryWithUsage[]>('/api/categories', asIs, []);
// month を渡すとその月の分だけ取得し、month が変わると取得し直す
export const useBudgets = (month?: string) =>
  useApiData<Budget, Budget[]>(withMonth('/api/budgets', month), asIs, []);
export const useExpenses = (month?: string) =>
  useApiData<Expense, Expense[]>(withMonth('/api/expenses', month), asIs, []);
export const useReserveBudgets = () => useApiData('/api/reserveBudgets', toReserveBudgetValues, {});

// 1種類分の読み込みの状態
type LoadStatus = {
  isLoading: boolean;
  isFetching: boolean;
  loadError: string | null;
  reload: () => void;
};

// 読み込み中・失敗の状態をまとめる（どれか1つでも読み込み中・失敗ならその状態）
// reload は失敗したものだけを読み込み直す
export function combineLoadStatus(...results: LoadStatus[]) {
  return {
    isLoading: results.some((result) => result.isLoading),
    isFetching: results.some((result) => result.isFetching),
    loadError: results.find((result) => result.loadError)?.loadError ?? null,
    reload: () => results.filter((result) => result.loadError).forEach((result) => result.reload()),
  };
}

// カレンダー用：カテゴリ・予算・支出・予備費をまとめて API から取得する
// ・予算・支出は month（'YYYY-MM'）の分だけ取得し、月を切り替えると取得し直す
// ・カテゴリ・予備費は件数が少ないので全件取得する
// ※データは呼び出した画面ごとに持つ（画面を移ると API から読み直す）
export function useFetchExpenseData(month: string) {
  const categories = useCategories();
  const budgets = useBudgets(month);
  const expenses = useExpenses(month);
  const reserveBudgets = useReserveBudgets();

  return {
    ...combineLoadStatus(categories, budgets, expenses, reserveBudgets),
    categories: categories.data,
    budgetList: budgets.data,
    setBudgetList: budgets.setData,
    expenseList: expenses.data,
    setExpenseList: expenses.setData,
    reserveBudgetValues: reserveBudgets.data,
    setReserveBudgetValues: reserveBudgets.setData,
  };
}
