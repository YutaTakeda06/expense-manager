import type { Budget } from "@/types/budget";
import type { Expense } from "@/types/expense";

// 1日分の集計結果
export type DailyTotal = {
  budget: number; // 予算の合計
  expense: number; // 支出の合計
  hasReserveExpense: boolean; // 予備費からの支出があるか
};

// 1か月分の集計結果
export type MonthlySummary = {
  budget: number; // 通常予算の合計
  expense: number; // 支出の合計（通常予算＋予備費）
  normalExpense: number; // 通常予算からの支出
  reserveExpense: number; // 予備費からの支出
  reserveBudget: number; // 予備費
  totalBudget: number; // 予算合計（通常予算＋予備費）
  normalRemainingBudget: number; // 通常予算残額
  reserveRemainingBudget: number; // 予備費残高
};

// 年・月を「YYYY-MM」形式にする
export function toMonthKey(year: number, month: number) {
  return `${year}-${String(month).padStart(2, "0")}`;
}

// 日付（YYYY-MM-DD）ごとに予算・支出を集計する
export function calcDailyTotals(budgets: Budget[], expenses: Expense[]) {
  const totals: Record<string, DailyTotal> = {};

  // その日の集計データを取得（なければ作る）
  const getTotal = (date: string) => {
    totals[date] ??= { budget: 0, expense: 0, hasReserveExpense: false };
    return totals[date];
  };

  budgets.forEach((budget) => {
    getTotal(budget.date).budget += budget.amount;
  });

  expenses.forEach((expense) => {
    const total = getTotal(expense.date);
    total.expense += expense.amount;

    if (expense.budgetType === "reserve") {
      total.hasReserveExpense = true;
    }
  });

  return totals;
}

// 指定した月（YYYY-MM）の予算・支出・残額を集計する
export function calcMonthlySummary(
  budgets: Budget[],
  expenses: Expense[],
  monthKey: string,
  reserveBudget: number
): MonthlySummary {
  // 金額の合計
  const sum = (items: { amount: number }[]) =>
    items.reduce((total, item) => total + item.amount, 0);

  const monthBudgets = budgets.filter((budget) =>
    budget.date.startsWith(monthKey)
  );
  const monthExpenses = expenses.filter((expense) =>
    expense.date.startsWith(monthKey)
  );

  const budget = sum(monthBudgets);
  const normalExpense = sum(
    monthExpenses.filter((expense) => expense.budgetType === "normal")
  );
  const reserveExpense = sum(
    monthExpenses.filter((expense) => expense.budgetType === "reserve")
  );

  return {
    budget,
    expense: sum(monthExpenses),
    normalExpense,
    reserveExpense,
    reserveBudget,
    totalBudget: budget + reserveBudget,
    normalRemainingBudget: budget - normalExpense,
    reserveRemainingBudget: reserveBudget - reserveExpense,
  };
}
