"use client";

import { useEffect, useState } from "react";

import type { Budget } from "@/types/budget";
import type { Expense } from "@/types/expense";
import type { Category } from "@/types/category";
import type { BudgetType } from "@/types/entry";

// ---- API から返される DB の行の形（列名は DB と同じ snake_case） ----

type CategoryRow = {
  id: number;
  category_name: string;
};

type BudgetRow = {
  id: number;
  date: string; // 'YYYY-MM-DD'
  amount: number;
  category_id: number | null;
  memo: string | null;
};

type ExpenseRow = BudgetRow & {
  budget_type: BudgetType;
};

type ReserveBudgetRow = {
  id: number;
  month: string; // 'YYYY-MM-01'（DATE 型。月の1日として保存）
  amount: number;
};

// API から配列データを取得する（配列でなければ失敗として扱う）
// ※このフックはブラウザで動くため、URL は同じサイトの /api/... を指定する
async function fetchRows<T>(path: string, signal: AbortSignal): Promise<T[]> {
  const res = await fetch(path, { cache: "no-store", signal });

  // APIから返されたデータをJavaScriptの配列に変換
  const rows = await res.json();
  if (!Array.isArray(rows)) {
    throw new Error(`${path} の取得に失敗しました。`);
  }

  return rows;
}

// 画面を開いたときに、カテゴリ・予算・支出・予備費を API から取得する
// ※データは呼び出した画面ごとに持つ（画面を移ると API から読み直す）
export function useFetchExpenseData() {
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [budgetList, setBudgetList] = useState<Budget[]>([]);
  const [expenseList, setExpenseList] = useState<Expense[]>([]);
  const [reserveBudgetValues, setReserveBudgetValues] = useState<
    Record<string, number>
  >({});

  useEffect(() => {
    const controller = new AbortController();

    const fetchAll = async () => {
      try {
        const [categoryRows, budgetRows, expenseRows, reserveBudgetRows] =
          await Promise.all([
            fetchRows<CategoryRow>("/api/categories", controller.signal),
            fetchRows<BudgetRow>("/api/budgets", controller.signal),
            fetchRows<ExpenseRow>("/api/expenses", controller.signal),
            fetchRows<ReserveBudgetRow>("/api/reserveBudgets", controller.signal),
          ]);

        // カテゴリの形式に変換
        setCategories(
          categoryRows.map((row) => ({
            id: row.id,
            categoryName: row.category_name,
          }))
        );

        // 予算の形式に変換
        setBudgetList(
          budgetRows.map((row) => ({
            id: row.id,
            date: row.date.slice(0, 10),
            amount: row.amount,
            categoryId: row.category_id,
            memo: row.memo ?? undefined,
          }))
        );

        // 支出の形式に変換
        setExpenseList(
          expenseRows.map((row) => ({
            id: row.id,
            date: row.date.slice(0, 10),
            amount: row.amount,
            categoryId: row.category_id,
            memo: row.memo ?? undefined,
            budgetType: row.budget_type,
          }))
        );

        // 予備費は「YYYY-MM」をキーにした形に変換
        setReserveBudgetValues(
          Object.fromEntries(
            reserveBudgetRows.map((row) => [row.month.slice(0, 7), row.amount])
          )
        );

        setIsLoading(false);
      } catch (error) {
        if (error instanceof Error && error.name === "AbortError") {
          return;
        }

        console.error("データの取得に失敗しました。", error);
        setLoadError("データの取得に失敗しました。");
        setIsLoading(false);
      }
    };

    fetchAll();

    return () => {
      controller.abort();
    };
  }, []);

  return {
    isLoading,
    loadError,
    categories,
    setCategories,
    budgetList,
    setBudgetList,
    expenseList,
    setExpenseList,
    reserveBudgetValues,
    setReserveBudgetValues,
  };
}
